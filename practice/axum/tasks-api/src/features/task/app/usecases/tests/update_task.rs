use crate::features::task::{
    app::{
        interfaces::task_repository::TaskRepository,
        usecases::{tests::support::InMemoryTaskRepository, update_task::UpdateTask},
    },
    domain::task::Task,
};

async fn prepared_repository() -> InMemoryTaskRepository {
    let repository = InMemoryTaskRepository::default();

    let task = Task::new(
        "1".to_string(),
        "Original".to_string(),
        Some("Descrição".to_string()),
    )
    .unwrap();

    repository.save(&task).await.unwrap();

    repository
}

async fn check_update(description: Option<String>) {
    let repository = prepared_repository().await;
    let usecase = UpdateTask::new(repository.clone());
    let other = Task::new(
        "2".to_string(),
        "Outra".to_string(),
        Some("Preservar".to_string()),
    )
    .unwrap();
    repository.save(&other).await.unwrap();
    let task = usecase
        .execute(
            "1".to_string(),
            "  Revisar Rust  ".to_string(),
            description.clone(),
        )
        .await
        .unwrap()
        .unwrap();
    assert_eq!(task.id, "1");
    assert_eq!(task.name, "Revisar Rust");
    assert_eq!(task.description, description);
    let stored = repository.find_all().await.unwrap();
    assert_eq!(stored.len(), 2);
    let updated = stored.iter().find(|item| item.id == "1").unwrap();
    assert_eq!(updated.name, task.name);
    assert_eq!(updated.description, description);
    let preserved = stored.iter().find(|item| item.id == other.id).unwrap();
    assert_eq!(preserved.name, other.name);
    assert_eq!(preserved.description, other.description);
}

#[tokio::test]
async fn updates_only_requested_task_and_preserves_identity() {
    check_update(Some("Nova descrição".to_string())).await;
}

#[tokio::test]
async fn removes_previous_description() {
    check_update(None).await;
}

#[tokio::test]
async fn returns_none_without_inserting_missing_task() {
    let repository = prepared_repository().await;
    let usecase = UpdateTask::new(repository.clone());

    let result = usecase
        .execute("missing".to_string(), "Nome".to_string(), None)
        .await
        .unwrap();

    assert!(result.is_none());
    assert_eq!(repository.find_all().await.unwrap().len(), 1);
}

#[tokio::test]
async fn invalid_fields_leave_task_unchanged() {
    let repository = prepared_repository().await;
    let usecase = UpdateTask::new(repository.clone());

    for (name, description) in [
        ("   ".to_string(), None),
        ("Nome".to_string(), Some("a".repeat(5_001))),
    ] {
        let result = usecase.execute("1".to_string(), name, description).await;

        assert!(result.is_err());
    }

    let stored = repository.find_all().await.unwrap();

    assert_eq!(stored[0].name, "Original");
    assert_eq!(stored[0].description, Some("Descrição".to_string()));
}

#[tokio::test]
async fn returns_repository_failure() {
    let original = Task::new(
        "1".to_string(),
        "Original".to_string(),
        Some("Descrição".to_string()),
    )
    .unwrap();
    let repository = InMemoryTaskRepository {
        fail_on_update: true,
        ..Default::default()
    };

    repository.save(&original).await.unwrap();

    let usecase = UpdateTask::new(repository.clone());
    let result = usecase
        .execute("1".to_string(), "Nome".to_string(), None)
        .await;

    assert_eq!(result.unwrap_err(), "falha simulada ao atualizar a tarefa");
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 1);
    assert_eq!(stored[0].name, original.name);
    assert_eq!(stored[0].description, original.description);
}
