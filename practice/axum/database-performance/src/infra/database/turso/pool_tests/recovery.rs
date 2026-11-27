use toasty::{Db, sql};
use toasty_core::driver::operation::TransactionMode;

use crate::infra::database::turso::{
    connect,
    pool_tests::support::{count_entries, pool},
};

async fn create_entries(pool: &Db) {
    sql::statement("CREATE TABLE entries (id INTEGER PRIMARY KEY)")
        .exec(&mut connect(pool).await.expect("deveria haver vaga"))
        .await
        .expect("a tabela deveria ser criada");
}

#[tokio::test]
async fn unfinished_transaction_rolls_back_and_releases_write_lock() {
    let mut pool = pool(1).await;
    create_entries(&pool).await;
    let mut transaction = pool
        .transaction_builder()
        .mode(TransactionMode::Immediate)
        .begin()
        .await
        .expect("a transação deveria iniciar");
    sql::statement("INSERT INTO entries VALUES (1)")
        .exec(&mut transaction)
        .await
        .expect("a escrita deveria funcionar");
    drop(transaction);

    sql::statement("INSERT INTO entries VALUES (2)")
        .exec(&mut pool)
        .await
        .expect("a escrita deveria prosseguir após o rollback");
    assert_eq!(count_entries(&pool).await, 1);
    let rows = sql::query("SELECT id FROM entries")
        .exec(&mut pool)
        .await
        .unwrap();
    assert_eq!(rows[0].as_record_unwrap()[0], toasty::stmt::Value::I64(2));
}

#[tokio::test]
async fn cancelling_a_transaction_rolls_back_and_restores_capacity() {
    let mut pool = pool(1).await;
    create_entries(&pool).await;
    let mut task_pool = pool.clone();
    let (started, ready) = tokio::sync::oneshot::channel();
    let task = tokio::spawn(async move {
        let mut transaction = task_pool
            .transaction()
            .await
            .expect("a transação deveria iniciar");
        sql::statement("INSERT INTO entries VALUES (1)")
            .exec(&mut transaction)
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
    sql::statement("INSERT INTO entries VALUES (2)")
        .exec(&mut pool)
        .await
        .expect("o banco deveria aceitar novas escritas");
}
