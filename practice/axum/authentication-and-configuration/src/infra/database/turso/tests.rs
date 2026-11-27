use std::time::{Duration, Instant};

use toasty::{sql, stmt::Value};
use toasty_core::driver::operation::TransactionMode;

use crate::config::database::BUSY_TIMEOUT;
use crate::infra::database::turso::{DatabaseError, connect, open_database, open_pool};

const INSERT_USER: &str = "INSERT INTO users (id, name, email, password_hash)
                          VALUES ('user-id', 'Maria', 'maria@example.com', 'hash-de-teste')";

#[tokio::test]
async fn opening_an_existing_database_skips_its_applied_migration() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("todo.db");
    let path = path.to_str().unwrap();
    {
        let database = open_database(path).await.unwrap();
        let mut connection = connect(&database).await.unwrap();
        sql::statement(INSERT_USER)
            .exec(&mut connection)
            .await
            .unwrap();
    }

    let database = open_database(path).await.unwrap();
    let mut connection = connect(&database).await.unwrap();
    let users = sql::query("SELECT name FROM users WHERE id = 'user-id'")
        .exec(&mut connection)
        .await
        .unwrap();
    assert_eq!(users.len(), 1);
    assert_eq!(users[0].as_record_unwrap()[0], Value::from("Maria"));

    let migrations = sql::query("SELECT id, name FROM __toasty_migrations")
        .exec(&mut connection)
        .await
        .unwrap();
    assert_eq!(migrations.len(), 1);
    let migration = migrations[0].as_record_unwrap();
    assert_eq!(migration[0], Value::I64(1));
    assert_eq!(migration[1], Value::from("0001_initial.sql"));
}

#[tokio::test]
async fn initial_migration_rejects_a_legacy_database_without_changing_application_data() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("legacy.db");
    let path = path.to_str().unwrap();
    let wait = Duration::from_secs(2);
    {
        let database = open_pool(path, 1, wait).await.unwrap();
        let mut connection = connect(&database).await.unwrap();
        sql::statement("CREATE TABLE lists (id TEXT PRIMARY KEY, name TEXT NOT NULL)")
            .exec(&mut connection)
            .await
            .unwrap();
        sql::statement("INSERT INTO lists VALUES ('old-id', 'Lista existente')")
            .exec(&mut connection)
            .await
            .unwrap();
    }

    assert!(matches!(
        open_database(path).await,
        Err(DatabaseError::Migration(_))
    ));

    let database = open_pool(path, 1, wait).await.unwrap();
    let mut connection = connect(&database).await.unwrap();
    let lists = sql::query("SELECT name FROM lists WHERE id = 'old-id'")
        .exec(&mut connection)
        .await
        .unwrap();
    assert_eq!(lists.len(), 1);
    assert_eq!(
        lists[0].as_record_unwrap()[0],
        Value::from("Lista existente")
    );

    let tables = sql::query(
        "SELECT name FROM sqlite_schema
         WHERE type = 'table' AND name IN ('users', 'tasks', 'refresh_sessions')",
    )
    .exec(&mut connection)
    .await
    .unwrap();
    assert!(tables.is_empty());
}

#[tokio::test]
async fn fresh_schema_requires_an_existing_owner_for_every_list() {
    let database = open_database(":memory:").await.unwrap();
    let mut connection = connect(&database).await.unwrap();

    sql::statement("INSERT INTO lists (id, name) VALUES ('list-id', 'Escola')")
        .exec(&mut connection)
        .await
        .expect_err("a lista precisa ter dono");
    sql::statement(
        "INSERT INTO lists (id, name, owner_id) VALUES ('list-id', 'Escola', 'user-id')",
    )
    .exec(&mut connection)
    .await
    .expect_err("o dono precisa existir");

    sql::statement(INSERT_USER)
        .exec(&mut connection)
        .await
        .unwrap();
    let inserted = sql::statement(
        "INSERT INTO lists (id, name, owner_id) VALUES ('list-id', 'Escola', 'user-id')",
    )
    .exec(&mut connection)
    .await
    .unwrap();
    assert_eq!(inserted, 1);
}

#[tokio::test]
async fn waiting_write_succeeds_when_other_transaction_releases_lock() {
    let database = open_database(":memory:")
        .await
        .expect("o banco deveria abrir");
    let mut first = connect(&database).await.expect("a conexão deveria abrir");
    let mut second = connect(&database).await.expect("a conexão deveria abrir");
    let transaction = first
        .transaction_builder()
        .mode(TransactionMode::Immediate)
        .begin()
        .await
        .expect("a primeira conexão deveria obter o bloqueio de escrita");

    let write = sql::statement(INSERT_USER).exec(&mut second);
    let release = async {
        tokio::task::spawn_blocking(|| std::thread::sleep(Duration::from_millis(50)))
            .await
            .expect("a espera de teste deveria terminar");
        transaction
            .commit()
            .await
            .expect("a primeira transação deveria liberar o bloqueio");
    };

    let (result, ()) = tokio::join!(write, release);
    assert_eq!(
        result.expect("a escrita deveria prosseguir após a liberação"),
        1
    );
}

#[tokio::test]
async fn waiting_write_returns_busy_after_timeout() {
    let database = open_database(":memory:")
        .await
        .expect("o banco deveria abrir");
    let mut first = connect(&database).await.expect("a conexão deveria abrir");
    let mut second = connect(&database).await.expect("a conexão deveria abrir");
    let transaction = first
        .transaction_builder()
        .mode(TransactionMode::Immediate)
        .begin()
        .await
        .expect("a primeira conexão deveria obter o bloqueio de escrita");

    let started = Instant::now();
    let result = sql::statement(INSERT_USER).exec(&mut second).await;

    assert!(
        result
            .as_ref()
            .is_err_and(toasty::Error::is_serialization_failure)
    );
    assert!(started.elapsed() >= BUSY_TIMEOUT);
    transaction
        .rollback()
        .await
        .expect("a transação de teste deveria ser desfeita");
}
