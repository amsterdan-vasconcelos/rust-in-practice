use std::time::Duration;

use toasty::{sql, stmt::Value};

use crate::infra::database::turso::{connect, pool_tests::support::pool};

#[tokio::test]
async fn clones_share_limit_and_waiting_has_a_deadline() {
    let pool = pool(5).await;
    let mut loans = Vec::new();
    for _ in 0..5 {
        let mut connection = connect(&pool.clone()).await.expect("deveria haver vaga");
        // A mesma tabela temporária em cada empréstimo exige conexões distintas.
        sql::statement("CREATE TEMP TABLE identity (id INTEGER)")
            .exec(&mut connection)
            .await
            .expect("cada empréstimo deveria ter sua própria conexão");
        let rows = sql::query("PRAGMA foreign_keys")
            .exec(&mut connection)
            .await
            .expect("o pragma deveria funcionar");
        assert_eq!(rows[0].as_record_unwrap()[0], Value::I64(1));
        loans.push(connection);
    }

    let started = std::time::Instant::now();
    let error = sql::query("SELECT 1")
        .exec(&mut pool.clone())
        .await
        .expect_err("o Toasty deveria respeitar o limite de conexões");
    assert!(error.is_connection_pool());
    assert!(started.elapsed() >= Duration::from_millis(50));
    assert_eq!(pool.pool().status().size, 5);

    drop(loans.pop());
    let rows = sql::query("SELECT 1")
        .exec(&mut pool.clone())
        .await
        .expect("a devolução deveria liberar uma vaga");
    assert_eq!(rows[0].as_record_unwrap()[0], Value::I64(1));
}

#[tokio::test]
async fn cancelled_waiter_does_not_lose_capacity() {
    let pool = pool(1).await;
    let connection = connect(&pool).await.expect("deveria haver vaga");
    assert!(
        tokio::time::timeout(Duration::from_millis(1), connect(&pool))
            .await
            .is_err()
    );
    drop(connection);
    let _next = connect(&pool)
        .await
        .expect("cancelar a espera não deveria perder a vaga");
    assert_eq!(pool.pool().status().size, 1);
}
