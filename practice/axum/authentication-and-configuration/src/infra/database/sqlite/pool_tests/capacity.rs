use std::time::{Duration, Instant};

use crate::infra::database::sqlite::{connection::open_pool, pool_tests::support::memory_pool};

#[tokio::test]
async fn clones_share_limit_and_waiting_has_a_deadline() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("todo.db");
    let wait = Duration::from_millis(50);
    let pool = open_pool(path.to_str().unwrap(), 5, wait).await.unwrap();
    let second_pool = pool.clone();
    let mut loans = Vec::new();
    for _ in 0..5 {
        let mut connection = second_pool.acquire().await.expect("deveria haver vaga");
        // A mesma tabela temporária em cada empréstimo exige conexões distintas.
        sqlx::query("CREATE TEMP TABLE identity (id INTEGER)")
            .execute(&mut *connection)
            .await
            .expect("cada empréstimo deveria ter sua própria conexão");
        let enabled: i64 = sqlx::query_scalar("PRAGMA foreign_keys")
            .fetch_one(&mut *connection)
            .await
            .unwrap();
        assert_eq!(enabled, 1);
        loans.push(connection);
    }

    let started = Instant::now();
    let result = pool.acquire().await;
    assert!(matches!(result, Err(sqlx::Error::PoolTimedOut)));
    assert!(started.elapsed() >= wait);
    assert_eq!(pool.size(), 5);

    drop(loans.pop());
    let value: i64 = sqlx::query_scalar("SELECT 1")
        .fetch_one(&pool)
        .await
        .expect("a devolução deveria liberar uma vaga");
    assert_eq!(value, 1);
    drop(loans);
    pool.close().await;
}

#[tokio::test]
async fn cancelled_waiter_does_not_lose_capacity() {
    let pool = memory_pool().await;
    let connection = pool.acquire().await.expect("deveria haver vaga");
    assert!(
        tokio::time::timeout(Duration::from_millis(1), pool.acquire())
            .await
            .is_err()
    );
    drop(connection);
    let _next = pool
        .acquire()
        .await
        .expect("cancelar a espera não deveria perder a vaga");
    assert_eq!(pool.size(), 1);
}
