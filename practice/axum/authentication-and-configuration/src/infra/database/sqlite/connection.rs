use std::time::Duration;

use sqlx::{
    SqlitePool,
    migrate::{MigrateError, Migrator},
    sqlite::{SqliteConnectOptions, SqliteJournalMode, SqlitePoolOptions},
};
use thiserror::Error;

use crate::config::database::{BUSY_TIMEOUT, POOL_SIZE, POOL_WAIT_TIMEOUT};

static MIGRATOR: Migrator = sqlx::migrate!();

#[derive(Debug, Error)]
pub enum DatabaseError {
    #[error("não foi possível abrir ou configurar o banco")]
    Connection(#[from] sqlx::Error),

    #[error("não foi possível aplicar as migrations do banco")]
    Migration(#[source] MigrateError),
}

pub async fn open_database(path: &str) -> Result<SqlitePool, DatabaseError> {
    let pool = open_pool(path, POOL_SIZE, POOL_WAIT_TIMEOUT).await?;
    MIGRATOR
        .run(&pool)
        .await
        .map_err(DatabaseError::Migration)?;
    Ok(pool)
}

fn connect_options(path: &str) -> SqliteConnectOptions {
    SqliteConnectOptions::new()
        .filename(path)
        .create_if_missing(true)
        .foreign_keys(true)
        .busy_timeout(BUSY_TIMEOUT)
        .journal_mode(SqliteJournalMode::Wal)
}

pub async fn open_pool(path: &str, size: u32, wait: Duration) -> sqlx::Result<SqlitePool> {
    let pool = SqlitePoolOptions::new().acquire_timeout(wait);
    if path == ":memory:" {
        // O esquema em memória pertence à conexão. Preserve-a entre empréstimos.
        let options = SqliteConnectOptions::new()
            .in_memory(true)
            .foreign_keys(true)
            .busy_timeout(BUSY_TIMEOUT);
        return pool
            .max_connections(1)
            .idle_timeout(None)
            .max_lifetime(None)
            .test_before_acquire(false)
            .connect_with(options)
            .await;
    }

    pool.max_connections(size)
        .connect_with(connect_options(path))
        .await
}
