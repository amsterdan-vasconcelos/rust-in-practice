use std::time::Duration;

use thiserror::Error;
use toasty::{Connection, Db, migration::MigrationSet, sql};
use toasty_driver_turso::Turso;

use crate::config::database::{BUSY_TIMEOUT, POOL_CREATE_TIMEOUT, POOL_SIZE, POOL_WAIT_TIMEOUT};

const MIGRATIONS: MigrationSet = toasty::embed_migrations!();

#[derive(Debug, Error)]
pub enum DatabaseError {
    #[error("não foi possível abrir ou configurar o banco")]
    Connection(#[from] toasty::Error),

    #[error("não foi possível aplicar as migrations do banco")]
    Migration(#[source] toasty::Error),
}

pub async fn open_database(path: &str) -> Result<Db, DatabaseError> {
    let db = open_pool(path, POOL_SIZE, POOL_WAIT_TIMEOUT).await?;
    MIGRATIONS
        .apply(&db)
        .await
        .map_err(DatabaseError::Migration)?;
    Ok(db)
}

pub(in crate::infra::turso) async fn open_pool(
    path: &str,
    size: usize,
    wait: Duration,
) -> toasty::Result<Db> {
    let driver = if path == ":memory:" {
        Turso::in_memory()
    } else {
        Turso::file(path)
    };
    Db::builder()
        .models(toasty::models!(crate::*))
        .max_pool_size(size)
        .pool_wait_timeout(Some(wait))
        .pool_create_timeout(Some(POOL_CREATE_TIMEOUT))
        .build(driver)
        .await
}

pub async fn connect(db: &Db) -> toasty::Result<Connection> {
    let mut connection = db.connection().await?;
    sql::statement("PRAGMA foreign_keys = ON")
        .exec(&mut connection)
        .await?;
    sql::statement(format!(
        "PRAGMA busy_timeout = {}",
        BUSY_TIMEOUT.as_millis()
    ))
    .exec(&mut connection)
    .await?;
    Ok(connection)
}
