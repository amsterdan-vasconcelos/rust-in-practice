use std::{
    path::{self, Path},
    time::Duration,
};

use sqlx::{
    SqlitePool,
    migrate::{MigrateError, Migrator},
    sqlite::{SqliteConnectOptions, SqliteJournalMode, SqlitePoolOptions},
};
use thiserror::Error;
use tokio::time::{self, Instant};

use crate::{
    config::database::{BUSY_TIMEOUT, POOL_SIZE, POOL_WAIT_TIMEOUT},
    infra::database::sqlite::{
        legacy_schema::validate,
        sql::{QueryFailure, classify},
    },
};

static MIGRATOR: Migrator = sqlx::migrate!();

#[derive(Debug, Error)]
pub enum DatabaseError {
    #[error("não foi possível abrir ou configurar o banco")]
    Connection(#[from] sqlx::Error),

    #[error("não foi possível aplicar as migrations do banco")]
    Migration(#[source] MigrateError),

    #[error("o esquema existente da tabela {0} é incompatível com a migração inicial")]
    IncompatibleSchema(String),
}

pub async fn open_database(path: &str) -> Result<SqlitePool, DatabaseError> {
    let pool = open_pool(path, POOL_SIZE, POOL_WAIT_TIMEOUT).await?;
    // No SQLite, o bloqueio de escrita serializa a validação e a migração.
    let mut transaction = pool.begin_with("BEGIN IMMEDIATE").await?;
    validate(&mut transaction).await?;
    MIGRATOR
        .run(&mut *transaction)
        .await
        .map_err(DatabaseError::Migration)?;
    transaction.commit().await?;
    Ok(pool)
}

fn connect_options(path: &Path) -> SqliteConnectOptions {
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

    // Um caminho absoluto é tratado como arquivo, inclusive se o nome começa com file:.
    let options = connect_options(&path::absolute(path)?);
    let pool = pool.max_connections(size);
    let deadline = Instant::now() + wait;
    loop {
        let result = pool
            .clone()
            .acquire_timeout(deadline.saturating_duration_since(Instant::now()))
            .connect_with(options.clone())
            .await;

        // Ativar WAL num arquivo novo pode devolver SQLITE_BUSY antes da migração.
        match result {
            Err(ref error)
                if Instant::now() < deadline && matches!(classify(error), QueryFailure::Busy) =>
            {
                let retry_at = Instant::now() + Duration::from_millis(25);
                time::sleep_until(retry_at.min(deadline)).await;
            }
            _ => return result,
        }
    }
}
