use toasty::{sql, stmt::Value};

use crate::infra::database::turso::{connect, pool_tests::support::pool};

#[tokio::test]
async fn reuses_connection_after_success_and_sql_error() {
    let pool = pool(1).await;
    let mut connection = connect(&pool).await.expect("deveria haver vaga");
    sql::statement("CREATE TEMP TABLE marker (value INTEGER)")
        .exec(&mut connection)
        .await
        .expect("a tabela deveria ser criada");
    sql::statement("INSERT INTO marker VALUES (42)")
        .exec(&mut connection)
        .await
        .expect("o marcador deveria ser salvo");
    assert!(
        sql::statement("INSERT INTO missing_table VALUES (1)")
            .exec(&mut connection)
            .await
            .is_err()
    );
    drop(connection);

    let mut connection = connect(&pool)
        .await
        .expect("uma falha sem transação deveria permitir reuso");
    let rows = sql::query("SELECT value FROM marker")
        .exec(&mut connection)
        .await
        .expect("a tabela temporária deveria continuar existindo");
    assert_eq!(rows[0].as_record_unwrap()[0], Value::I64(42));
    assert_eq!(pool.pool().status().size, 1);
}

#[tokio::test]
async fn configures_foreign_keys_again_when_reusing_a_connection() {
    let pool = pool(1).await;
    let mut connection = connect(&pool).await.expect("deveria haver vaga");
    sql::statement("CREATE TABLE parent (id INTEGER PRIMARY KEY)")
        .exec(&mut connection)
        .await
        .unwrap();
    sql::statement("CREATE TABLE child (parent_id INTEGER REFERENCES parent(id))")
        .exec(&mut connection)
        .await
        .unwrap();
    sql::statement("PRAGMA foreign_keys = OFF")
        .exec(&mut connection)
        .await
        .expect("o teste deveria alterar a configuração");
    drop(connection);

    let mut connection = connect(&pool)
        .await
        .expect("a conexão deveria aplicar suas configurações novamente");
    let rows = sql::query("PRAGMA foreign_keys")
        .exec(&mut connection)
        .await
        .expect("a configuração deveria ser consultada");
    assert_eq!(rows[0].as_record_unwrap()[0], Value::I64(1));
    assert!(
        sql::statement("INSERT INTO child VALUES (1)")
            .exec(&mut connection)
            .await
            .is_err()
    );
}
