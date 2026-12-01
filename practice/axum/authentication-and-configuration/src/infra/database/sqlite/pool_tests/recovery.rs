use sqlx::SqlitePool;

use crate::infra::database::sqlite::pool_tests::support::{count_entries, memory_pool};

async fn create_entries(pool: &SqlitePool) {
    sqlx::query("CREATE TABLE entries (id INTEGER PRIMARY KEY)")
        .execute(pool)
        .await
        .expect("a tabela deveria ser criada");
}

#[tokio::test]
async fn unfinished_transaction_rolls_back_and_releases_write_lock() {
    let pool = memory_pool().await;
    create_entries(&pool).await;
    let mut transaction = pool.begin_with("BEGIN IMMEDIATE").await.unwrap();
    sqlx::query("INSERT INTO entries VALUES (1)")
        .execute(&mut *transaction)
        .await
        .expect("a escrita deveria funcionar");
    drop(transaction);

    sqlx::query("INSERT INTO entries VALUES (2)")
        .execute(&pool)
        .await
        .expect("a escrita deveria prosseguir após o rollback");
    assert_eq!(count_entries(&pool).await, 1);
    let id: i64 = sqlx::query_scalar("SELECT id FROM entries")
        .fetch_one(&pool)
        .await
        .unwrap();
    assert_eq!(id, 2);
}

#[tokio::test]
async fn cancelling_a_transaction_rolls_back_and_restores_capacity() {
    let pool = memory_pool().await;
    create_entries(&pool).await;
    let task_pool = pool.clone();
    let (started, ready) = tokio::sync::oneshot::channel();
    let task = tokio::spawn(async move {
        let mut transaction = task_pool.begin().await.unwrap();
        sqlx::query("INSERT INTO entries VALUES (1)")
            .execute(&mut *transaction)
            .await
            .expect("a escrita deveria funcionar");
        started.send(()).expect("o teste deveria aguardar o início");
        std::future::pending::<()>().await;
        drop(transaction);
    });
    ready.await.expect("a transação deveria estar aberta");
    task.abort();
    assert!(
        task.await
            .expect_err("a tarefa deveria ser cancelada")
            .is_cancelled()
    );
    assert_eq!(count_entries(&pool).await, 0);
    sqlx::query("INSERT INTO entries VALUES (2)")
        .execute(&pool)
        .await
        .expect("o banco deveria aceitar novas escritas");
}
