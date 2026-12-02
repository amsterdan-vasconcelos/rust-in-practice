use std::path::PathBuf;

use sqlx::{Connection, SqliteConnection, sqlite::SqliteConnectOptions};
use uuid::Uuid;

use crate::infra::database::sqlite::{
    connection::open_database,
    error::{QueryFailure, classify},
};

struct TemporaryDatabase {
    directory: PathBuf,
}

impl TemporaryDatabase {
    fn new() -> Self {
        let directory =
            std::env::temp_dir().join(format!("lists-and-tasks-test-{}", Uuid::new_v4()));
        std::fs::create_dir(&directory).expect("a pasta temporária deveria ser criada");
        Self { directory }
    }

    fn path(&self) -> String {
        self.directory
            .join("test.db")
            .to_str()
            .expect("o caminho deveria conter texto válido")
            .to_owned()
    }
}

impl Drop for TemporaryDatabase {
    fn drop(&mut self) {
        // Limpeza também ao encerrar um teste com panic, sem provocar um segundo panic.
        let _ = std::fs::remove_dir_all(&self.directory);
    }
}

#[tokio::test]
async fn initializes_legacy_database_without_losing_existing_lists() {
    let temporary = TemporaryDatabase::new();
    let path = temporary.path();
    let list_id = Uuid::new_v4().to_string();
    {
        let options = SqliteConnectOptions::new()
            .filename(&path)
            .create_if_missing(true);
        let mut connection = SqliteConnection::connect_with(&options).await.unwrap();
        sqlx::query(include_str!("migrations/0001_create_lists.sql"))
            .execute(&mut connection)
            .await
            .unwrap();
        sqlx::query("INSERT INTO lists (id, name) VALUES (?1, ?2)")
            .bind(list_id.as_str())
            .bind("Já existente")
            .execute(&mut connection)
            .await
            .unwrap();
        connection.close().await.unwrap();
    }

    let database = open_database(&path)
        .await
        .expect("o banco antigo deveria ser inicializado");
    let rows: Vec<(String, String)> = sqlx::query_as("SELECT id, name FROM lists")
        .fetch_all(&database)
        .await
        .unwrap();
    assert_eq!(rows, vec![(list_id.clone(), "Já existente".to_owned())]);

    sqlx::query("INSERT INTO tasks (id, list_id, name, description) VALUES (?1, ?2, ?3, NULL)")
        .bind(Uuid::new_v4().to_string())
        .bind(list_id)
        .bind("Estudar".to_string())
        .execute(&database)
        .await
        .expect("a migração deveria disponibilizar a tabela de tarefas");
    database.close().await;
}

#[tokio::test]
async fn reopening_database_preserves_lists_and_tasks() {
    let temporary = TemporaryDatabase::new();
    let path = temporary.path();
    let list_id = Uuid::new_v4().to_string();
    let task_id = Uuid::new_v4().to_string();
    {
        let database = open_database(&path).await.unwrap();
        sqlx::query("INSERT INTO lists (id, name) VALUES (?1, ?2)")
            .bind(list_id.as_str())
            .bind("Escola")
            .execute(&database)
            .await
            .unwrap();
        sqlx::query("INSERT INTO tasks (id, list_id, name, description) VALUES (?1, ?2, ?3, ?4)")
            .bind(task_id.as_str())
            .bind(list_id.as_str())
            .bind("Estudar")
            .bind("Descrição persistida")
            .execute(&database)
            .await
            .unwrap();
        database.close().await;
    }

    for reopening in 1..=2 {
        let database = open_database(&path)
            .await
            .expect("o banco deveria reabrir sem repetir ou apagar dados");
        let rows: Vec<(String, String, String, String, Option<String>)> = sqlx::query_as(
            "SELECT lists.id, lists.name, tasks.id, tasks.name, tasks.description
             FROM lists JOIN tasks ON tasks.list_id = lists.id",
        )
        .fetch_all(&database)
        .await
        .unwrap();
        assert_eq!(
            rows,
            vec![(
                list_id.clone(),
                "Escola".to_owned(),
                task_id.clone(),
                "Estudar".to_owned(),
                Some("Descrição persistida".to_owned())
            )],
            "reabertura {reopening}"
        );
        database.close().await;
    }
}

#[tokio::test]
async fn each_connection_rejects_tasks_without_an_existing_list() {
    let temporary = TemporaryDatabase::new();
    let path = temporary.path();
    let first = open_database(&path).await.unwrap();
    let second = open_database(&path).await.unwrap();

    for database in [&first, &second] {
        let error = sqlx::query("INSERT INTO tasks (id, list_id, name) VALUES (?1, ?2, ?3)")
            .bind(Uuid::new_v4().to_string())
            .bind(Uuid::new_v4().to_string())
            .bind("Órfã")
            .execute(database)
            .await
            .expect_err("cada conexão deveria aplicar a chave estrangeira");
        assert!(matches!(classify(&error), QueryFailure::Constraint));
    }

    let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM tasks")
        .fetch_one(&first)
        .await
        .unwrap();
    assert_eq!(count, 0);
    first.close().await;
    second.close().await;
}
