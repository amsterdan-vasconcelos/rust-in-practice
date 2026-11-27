use toasty::sql;

use std::path::PathBuf;

use crate::infra::database::turso::connection::{connect, open_database};
use toasty::Db;
use uuid::Uuid;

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
        let database = Db::builder()
            .connect(&format!("turso:{path}"))
            .await
            .unwrap();
        let mut connection = connect(&database).await.unwrap();
        sql::statement(include_str!("migrations/0001_create_lists.sql"))
            .exec(&mut connection)
            .await
            .unwrap();
        sql::statement("INSERT INTO lists (id, name) VALUES (?1, ?2)")
            .bind(list_id.as_str())
            .bind("Já existente")
            .exec(&mut connection)
            .await
            .unwrap();
    }

    let database = open_database(&path)
        .await
        .expect("o banco antigo deveria ser inicializado");
    let mut connection = connect(&database).await.unwrap();
    let rows = sql::query("SELECT id, name FROM lists")
        .exec(&mut connection)
        .await
        .unwrap();
    let row = rows
        .first()
        .expect("a lista antiga deveria ser preservada")
        .as_record_unwrap();
    assert_eq!(row[0].as_str().unwrap(), list_id);
    assert_eq!(row[1].as_str().unwrap(), "Já existente");
    assert_eq!(rows.len(), 1);

    sql::statement("INSERT INTO tasks (id, list_id, name, description) VALUES (?1, ?2, ?3, NULL)")
        .bind(Uuid::new_v4().to_string())
        .bind(list_id)
        .bind("Estudar".to_string())
        .exec(&mut connection)
        .await
        .expect("a migração deveria disponibilizar a tabela de tarefas");
}

#[tokio::test]
async fn reopening_database_preserves_lists_and_tasks() {
    let temporary = TemporaryDatabase::new();
    let path = temporary.path();
    let list_id = Uuid::new_v4().to_string();
    let task_id = Uuid::new_v4().to_string();
    {
        let database = open_database(&path).await.unwrap();
        let mut connection = connect(&database).await.unwrap();
        sql::statement("INSERT INTO lists (id, name) VALUES (?1, ?2)")
            .bind(list_id.as_str())
            .bind("Escola")
            .exec(&mut connection)
            .await
            .unwrap();
        sql::statement(
            "INSERT INTO tasks (id, list_id, name, description) VALUES (?1, ?2, ?3, ?4)",
        )
        .bind(task_id.as_str())
        .bind(list_id.as_str())
        .bind("Estudar")
        .bind("Descrição persistida")
        .exec(&mut connection)
        .await
        .unwrap();
    }

    for reopening in 1..=2 {
        let database = open_database(&path)
            .await
            .expect("o banco deveria reabrir sem repetir ou apagar dados");
        let mut connection = connect(&database).await.unwrap();
        let rows = sql::query(
            "SELECT lists.id, lists.name, tasks.id, tasks.name, tasks.description
             FROM lists JOIN tasks ON tasks.list_id = lists.id",
        )
        .exec(&mut connection)
        .await
        .unwrap();
        let row = rows
            .first()
            .expect("a lista e a tarefa deveriam continuar relacionadas")
            .as_record_unwrap();
        assert_eq!(row[0].as_str().unwrap(), list_id, "reabertura {reopening}");
        assert_eq!(row[1].as_str().unwrap(), "Escola");
        assert_eq!(row[2].as_str().unwrap(), task_id);
        assert_eq!(row[3].as_str().unwrap(), "Estudar");
        assert_eq!(row[4].as_str().unwrap(), "Descrição persistida");
        assert_eq!(
            rows.len(),
            1,
            "a reabertura não deveria duplicar os registros"
        );
    }
}

#[tokio::test]
async fn each_connection_rejects_tasks_without_an_existing_list() {
    let database = open_database(":memory:").await.unwrap();
    let mut first = connect(&database).await.unwrap();
    let mut second = connect(&database).await.unwrap();
    for connection in [&mut first, &mut second] {
        let result = sql::statement("INSERT INTO tasks (id, list_id, name) VALUES (?1, ?2, ?3)")
            .bind(Uuid::new_v4().to_string())
            .bind(Uuid::new_v4().to_string())
            .bind("Órfã".to_string())
            .exec(connection)
            .await;
        assert!(
            result
                .as_ref()
                .is_err_and(crate::infra::database::turso::error::is_constraint),
            "cada conexão deveria aplicar a chave estrangeira: {result:?}"
        );
    }
    let rows = sql::query("SELECT COUNT(*) FROM tasks")
        .exec(&mut first)
        .await
        .unwrap();
    assert_eq!(rows[0].as_record_unwrap()[0], toasty::stmt::Value::I64(0));
}
