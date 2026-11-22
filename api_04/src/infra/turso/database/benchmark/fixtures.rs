use std::io;
use tempfile::TempDir;
use toasty::sql;

use turso::{Builder, Connection, Database};
use uuid::Uuid;

use crate::{
    config::database::BUSY_TIMEOUT,
    features::user::domain::user_id::TEST_USER_ID,
    infra::turso::database::{connect, open_database},
};

pub(super) const LIST_ID: &str = "00000000-0000-4000-8000-000000000001";

pub(super) struct Fixture {
    // Os campos são descartados nesta ordem: banco primeiro, diretório depois.
    pub database: Database,
    pub path: String,
    _directory: TempDir,
}

impl Fixture {
    pub async fn new() -> Result<Self, Box<dyn std::error::Error>> {
        let directory = tempfile::Builder::new()
            .prefix("todo-api-db-cost-")
            .tempdir()?;
        let path = directory.path().join("benchmark.db");
        let path = path
            .to_str()
            .ok_or_else(|| io::Error::other("caminho inválido"))?;
        let pool = open_database(path).await?;
        let mut connection = connect(&pool).await?;
        let mut transaction = connection.transaction().await?;

        sql::statement(
            "INSERT INTO users (id, name, email, password_hash)
             VALUES (?1, 'Benchmark', 'benchmark@example.test', 'hash-de-teste')",
        )
        .bind(TEST_USER_ID)
        .exec(&mut transaction)
        .await?;

        for index in 0..100_u128 {
            let id = if index == 0 {
                LIST_ID.to_string()
            } else {
                Uuid::from_u128(index).to_string()
            };
            sql::statement("INSERT INTO lists (id, name, owner_id) VALUES (?1, ?2, ?3)")
                .bind(id)
                .bind(format!("Lista {index:04}"))
                .bind(TEST_USER_ID)
                .exec(&mut transaction)
                .await?;
        }
        let description = "Benchmark de tarefas Rust. ".repeat(20);
        let description = &description[..256];
        for index in 0..200_u128 {
            sql::statement(
                "INSERT INTO tasks (id, list_id, name, description) VALUES (?1, ?2, ?3, ?4)",
            )
            .bind(Uuid::from_u128(index + 1000).to_string())
            .bind(LIST_ID)
            .bind(format!("Tarefa {index:04}"))
            .bind(description)
            .exec(&mut transaction)
            .await?;
        }
        transaction.commit().await?;
        drop(connection);
        drop(pool);
        let database = Builder::new_local(path).build().await?;
        Ok(Self {
            database,
            path: path.to_owned(),
            _directory: directory,
        })
    }
}

pub(super) async fn native_connect(database: &Database) -> turso::Result<Connection> {
    let connection = database.connect()?;
    connection.busy_timeout(BUSY_TIMEOUT)?;
    connection.execute("PRAGMA foreign_keys = ON", ()).await?;
    Ok(connection)
}
