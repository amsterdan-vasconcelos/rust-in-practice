use std::time::Instant;

use crate::{
    config::database::{BUSY_TIMEOUT, POOL_SIZE, POOL_WAIT_TIMEOUT},
    infra::database::sqlite::{
        DatabaseError,
        connection::open_pool,
        open_database,
        sql::{QueryFailure, classify},
    },
};

const INSERT_USER: &str = "INSERT INTO users (id, name, email, password_hash)
                          VALUES ('user-id', 'Maria', 'maria@example.com', 'hash-de-teste')";

#[tokio::test]
async fn opening_an_existing_database_skips_its_applied_migration() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("todo.db");
    let path = path.to_str().unwrap();
    let database = open_database(path).await.unwrap();
    sqlx::query(INSERT_USER).execute(&database).await.unwrap();
    database.close().await;

    let database = open_database(path).await.unwrap();
    let users: Vec<String> = sqlx::query_scalar("SELECT name FROM users WHERE id = 'user-id'")
        .fetch_all(&database)
        .await
        .unwrap();
    assert_eq!(users, ["Maria"]);

    let migrations: Vec<(i64, String, bool)> =
        sqlx::query_as("SELECT version, description, success FROM _sqlx_migrations")
            .fetch_all(&database)
            .await
            .unwrap();
    assert_eq!(migrations, [(1, "initial".into(), true)]);
    database.close().await;
}

#[tokio::test]
async fn existing_compatible_schema_is_adopted_without_rewriting_data() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("existing.db");
    let path = path.to_str().unwrap();
    let database = open_pool(path, POOL_SIZE, POOL_WAIT_TIMEOUT).await.unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/0001_initial.sql"))
        .execute(&database)
        .await
        .unwrap();
    sqlx::raw_sql(
        "INSERT INTO users (id, name, email, password_hash)
         VALUES ('user-id', 'Maria', 'maria@example.com', 'hash-de-teste');
         INSERT INTO lists (id, name, owner_id) VALUES ('list-id', 'Escola', 'user-id');
         INSERT INTO tasks (id, list_id, name) VALUES ('task-id', 'list-id', 'Estudar');
         INSERT INTO refresh_sessions (id, user_id, token_hash, expires_at)
         VALUES ('session-id', 'user-id', 'hash-da-sessao', 123);",
    )
    .execute(&database)
    .await
    .unwrap();
    database.close().await;

    let database = open_database(path).await.unwrap();
    let data: (String, String, String, String) = sqlx::query_as(
        "SELECT users.password_hash, lists.name, tasks.name, refresh_sessions.token_hash
         FROM users JOIN lists ON lists.owner_id = users.id
         JOIN tasks ON tasks.list_id = lists.id
         JOIN refresh_sessions ON refresh_sessions.user_id = users.id",
    )
    .fetch_one(&database)
    .await
    .unwrap();
    assert_eq!(
        data,
        (
            "hash-de-teste".into(),
            "Escola".into(),
            "Estudar".into(),
            "hash-da-sessao".into()
        )
    );
    database.close().await;
}

#[tokio::test]
async fn initial_migration_rejects_a_legacy_database_without_changing_application_data() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("legacy.db");
    let path = path.to_str().unwrap();
    let database = open_pool(path, 1, POOL_WAIT_TIMEOUT).await.unwrap();
    sqlx::raw_sql(
        "CREATE TABLE lists (id TEXT PRIMARY KEY, name TEXT NOT NULL);
         INSERT INTO lists VALUES ('old-id', 'Lista existente');",
    )
    .execute(&database)
    .await
    .unwrap();
    database.close().await;

    assert!(matches!(
        open_database(path).await,
        Err(DatabaseError::IncompatibleSchema(_))
    ));

    let database = open_pool(path, 1, POOL_WAIT_TIMEOUT).await.unwrap();
    let lists: Vec<String> = sqlx::query_scalar("SELECT name FROM lists WHERE id = 'old-id'")
        .fetch_all(&database)
        .await
        .unwrap();
    assert_eq!(lists, ["Lista existente"]);

    let tables: Vec<String> = sqlx::query_scalar(
        "SELECT name FROM sqlite_schema
         WHERE type = 'table' AND name IN ('users', 'tasks', 'refresh_sessions')",
    )
    .fetch_all(&database)
    .await
    .unwrap();
    assert!(tables.is_empty());
    database.close().await;
}

#[tokio::test]
async fn fresh_schema_requires_an_existing_owner_for_every_list() {
    let database = open_database(":memory:").await.unwrap();
    sqlx::query("INSERT INTO lists (id, name) VALUES ('list-id', 'Escola')")
        .execute(&database)
        .await
        .expect_err("a lista precisa ter dono");
    sqlx::query("INSERT INTO lists (id, name, owner_id) VALUES ('list-id', 'Escola', 'user-id')")
        .execute(&database)
        .await
        .expect_err("o dono precisa existir");

    sqlx::query(INSERT_USER).execute(&database).await.unwrap();
    let inserted = sqlx::query(
        "INSERT INTO lists (id, name, owner_id) VALUES ('list-id', 'Escola', 'user-id')",
    )
    .execute(&database)
    .await
    .unwrap();
    assert_eq!(inserted.rows_affected(), 1);
}

#[tokio::test]
async fn existing_schema_without_foreign_keys_is_rejected() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("incompatible.db");
    let path = path.to_str().unwrap();
    let database = open_pool(path, POOL_SIZE, POOL_WAIT_TIMEOUT).await.unwrap();

    let schema = include_str!("../../../../migrations/0001_initial.sql")
        .replace(" REFERENCES lists(id) ON DELETE CASCADE", "");
    // O SQL é a migração do teste com uma cláusula fixa removida.
    sqlx::raw_sql(sqlx::AssertSqlSafe(schema))
        .execute(&database)
        .await
        .unwrap();
    database.close().await;

    assert!(matches!(
        open_database(path).await,
        Err(DatabaseError::IncompatibleSchema(table)) if table == "tasks"
    ));

    let database = open_pool(path, POOL_SIZE, POOL_WAIT_TIMEOUT).await.unwrap();
    let has_history: bool = sqlx::query_scalar(
        "SELECT EXISTS(SELECT 1 FROM sqlite_schema WHERE name = '_sqlx_migrations')",
    )
    .fetch_one(&database)
    .await
    .unwrap();
    assert!(!has_history);
    database.close().await;
}

#[tokio::test]
async fn concurrent_startups_apply_initial_migration_once() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("shared.db");
    let path = path.to_str().unwrap();
    let (first, second) = tokio::join!(open_database(path), open_database(path));
    let first = first.unwrap();
    let second = second.unwrap();

    let migrations: i64 = sqlx::query_scalar("SELECT count(*) FROM _sqlx_migrations")
        .fetch_one(&second)
        .await
        .unwrap();
    assert_eq!(migrations, 1);
    first.close().await;
    second.close().await;
}

#[tokio::test]
async fn waiting_write_succeeds_when_other_transaction_releases_lock() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("todo.db");
    let database = open_database(path.to_str().unwrap()).await.unwrap();
    let transaction = database.begin_with("BEGIN IMMEDIATE").await.unwrap();

    let write = sqlx::query(INSERT_USER).execute(&database);
    let release = async {
        tokio::time::sleep(std::time::Duration::from_millis(50)).await;
        transaction.commit().await.unwrap();
    };

    let (result, ()) = tokio::join!(write, release);
    assert_eq!(result.unwrap().rows_affected(), 1);
    database.close().await;
}

#[tokio::test]
async fn waiting_write_returns_busy_after_timeout() {
    let directory = tempfile::tempdir().unwrap();
    let path = directory.path().join("todo.db");
    let database = open_database(path.to_str().unwrap()).await.unwrap();
    let transaction = database.begin_with("BEGIN IMMEDIATE").await.unwrap();

    let started = Instant::now();
    let error = sqlx::query(INSERT_USER)
        .execute(&database)
        .await
        .expect_err("a escrita deveria esgotar o prazo");
    assert!(matches!(classify(&error), QueryFailure::Busy));
    assert!(started.elapsed() >= BUSY_TIMEOUT);

    transaction.rollback().await.unwrap();
    database.close().await;
}
