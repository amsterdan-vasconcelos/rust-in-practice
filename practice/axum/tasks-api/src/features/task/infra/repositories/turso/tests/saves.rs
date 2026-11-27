use crate::features::task::{
    app::interfaces::task_repository::TaskRepository, domain::task::Task,
    infra::repositories::turso::turso_task_repository::TursoTaskRepository,
};

use crate::features::task::infra::repositories::turso::tests::support::test_database;

async fn save_and_check(description: Option<String>) {
    let mut database = test_database().await;
    let repository = TursoTaskRepository::new(database.clone());

    let task = Task::new(
        "task-1".to_string(),
        "Estudar Rust".to_string(),
        description,
    )
    .expect("a tarefa deveria ser válida");

    repository
        .save(&task)
        .await
        .expect("a tarefa deveria ser salva");

    let rows = toasty::sql::query("SELECT id, name, description FROM tasks")
        .exec(&mut database)
        .await
        .expect("a consulta deveria funcionar");

    assert_eq!(rows.len(), 1);
    let fields = rows[0].as_record_unwrap();
    assert_eq!(fields[0], toasty::stmt::Value::from(task.id));
    assert_eq!(fields[1], toasty::stmt::Value::from(task.name));
    assert_eq!(fields[2], toasty::stmt::Value::from(task.description));
}

#[tokio::test]
async fn saves_task_with_description() {
    save_and_check(Some("  Ler sobre Rust\nFazer exercícios  ".to_string())).await;
}

#[tokio::test]
async fn saves_task_without_description() {
    save_and_check(None).await;
}

#[tokio::test]
async fn saves_task_with_empty_description() {
    save_and_check(Some(String::new())).await;
}

#[tokio::test]
async fn rejects_duplicate_id() {
    let database = test_database().await;

    let repository = TursoTaskRepository::new(database);

    let task = Task::new("task-1".to_string(), "Estudar Rust".to_string(), None)
        .expect("a tarefa deveria ser válida");

    repository
        .save(&task)
        .await
        .expect("o primeiro salvamento deveria funcionar");

    let result = repository.save(&task).await;

    assert_eq!(result.unwrap_err(), "não foi possível salvar a tarefa");
}
