use uuid::Uuid;

use crate::features::task::app::usecases::{
    create_task::CreateTask, tests::support::InMemoryTaskRepository,
};

#[tokio::test]
async fn creates_and_saves_a_valid_task() {
    let repository = InMemoryTaskRepository::default();
    let usecase = CreateTask::new(repository.clone());

    let task = usecase
        .execute(
            "  Estudar Rust  ".to_string(),
            Some("Ler sobre ownership".to_string()),
        )
        .await
        .expect("a tarefa deveria ser criada");

    Uuid::parse_str(&task.id).expect("o identificador deveria ser um UUID válido");

    assert_eq!(task.name, "Estudar Rust");
    assert_eq!(task.description, Some("Ler sobre ownership".to_string()));

    let saved_tasks = repository.tasks.lock().unwrap();

    assert_eq!(saved_tasks.len(), 1);
    assert_eq!(saved_tasks[0].id, task.id);
    assert_eq!(saved_tasks[0].name, task.name);
    assert_eq!(saved_tasks[0].description, task.description);
}

#[tokio::test]
async fn rejects_invalid_name_without_saving() {
    let repository = InMemoryTaskRepository::default();
    let usecase = CreateTask::new(repository.clone());

    let result = usecase.execute("   ".to_string(), None).await;

    assert!(result.is_err());
    assert!(repository.tasks.lock().unwrap().is_empty());
}

#[tokio::test]
async fn rejects_invalid_description_without_saving() {
    let repository = InMemoryTaskRepository::default();
    let usecase = CreateTask::new(repository.clone());

    let result = usecase
        .execute("Estudar Rust".to_string(), Some("a".repeat(5_001)))
        .await;

    assert!(result.is_err());
    assert!(repository.tasks.lock().unwrap().is_empty());
}

#[tokio::test]
async fn returns_repository_failure() {
    let repository = InMemoryTaskRepository {
        fail_on_save: true,
        ..Default::default()
    };

    let usecase = CreateTask::new(repository.clone());

    let result = usecase.execute("Estudar Rust".to_string(), None).await;

    assert_eq!(result.unwrap_err(), "falha simulada ao salvar a tarefa");

    assert!(repository.tasks.lock().unwrap().is_empty());
}
