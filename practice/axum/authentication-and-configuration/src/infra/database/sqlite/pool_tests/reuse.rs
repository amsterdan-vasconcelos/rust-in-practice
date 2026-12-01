use crate::infra::database::sqlite::pool_tests::support::memory_pool;

#[tokio::test]
async fn reuses_connection_after_success_and_sql_error() {
    let pool = memory_pool().await;
    let mut connection = pool.acquire().await.expect("deveria haver vaga");
    sqlx::query("CREATE TEMP TABLE marker (value INTEGER)")
        .execute(&mut *connection)
        .await
        .expect("a tabela deveria ser criada");
    sqlx::query("INSERT INTO marker VALUES (42)")
        .execute(&mut *connection)
        .await
        .expect("o marcador deveria ser salvo");
    assert!(
        sqlx::query("INSERT INTO missing_table VALUES (1)")
            .execute(&mut *connection)
            .await
            .is_err()
    );
    drop(connection);

    let marker: i64 = sqlx::query_scalar("SELECT value FROM marker")
        .fetch_one(&pool)
        .await
        .expect("a tabela temporária deveria continuar existindo");
    assert_eq!(marker, 42);
    assert_eq!(pool.size(), 1);
}

#[tokio::test]
async fn keeps_foreign_keys_enabled_when_reusing_a_connection() {
    let pool = memory_pool().await;
    let mut connection = pool.acquire().await.expect("deveria haver vaga");
    sqlx::raw_sql(
        "CREATE TABLE parent (id INTEGER PRIMARY KEY);
         CREATE TABLE child (parent_id INTEGER REFERENCES parent(id));",
    )
    .execute(&mut *connection)
    .await
    .unwrap();
    drop(connection);

    let mut connection = pool.acquire().await.expect("deveria haver vaga");
    let enabled: i64 = sqlx::query_scalar("PRAGMA foreign_keys")
        .fetch_one(&mut *connection)
        .await
        .unwrap();
    assert_eq!(enabled, 1);
    assert!(
        sqlx::query("INSERT INTO child VALUES (1)")
            .execute(&mut *connection)
            .await
            .is_err()
    );
}
