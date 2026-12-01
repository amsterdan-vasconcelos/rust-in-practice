use crate::{
    features::{
        list::domain::list_id::ListId,
        task::app::usecases::{
            create_task::{CreateTask, CreateTaskError},
            tests::support::{InMemoryTaskRepository, assert_persistence_source, command},
        },
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn creates_and_saves_task_with_description() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let created = CreateTask::new(repository.clone())
        .execute(test_user_id(), command(list_id, "Estudar"))
        .await
        .unwrap();
    assert_eq!(created.list_id, list_id);
    assert_eq!(created.name.as_str(), "Estudar");
    assert_eq!(
        created.description.as_ref().map(|value| value.as_str()),
        Some("Descrição")
    );
    let saved = repository.tasks.lock().unwrap();
    assert_eq!(saved.len(), 1);
    assert_eq!(saved[0].id, created.id);
    assert_eq!(saved[0].name, created.name);
    assert_eq!(saved[0].description, created.description);
}

#[tokio::test]
async fn creates_task_without_description() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let mut input = command(list_id, "Estudar");
    input.description = None;
    let created = CreateTask::new(repository.clone())
        .execute(test_user_id(), input)
        .await
        .unwrap();
    assert!(created.description.is_none());
    let saved = repository.tasks.lock().unwrap();
    assert_eq!(saved.len(), 1);
    assert_eq!(saved[0].id, created.id);
    assert!(saved[0].description.is_none());
}

#[tokio::test]
async fn missing_list_is_a_business_error_without_saving() {
    let repository = InMemoryTaskRepository::new(ListId::new());
    let result = CreateTask::new(repository.clone())
        .execute(test_user_id(), command(ListId::new(), "Estudar"))
        .await;
    assert!(matches!(result, Err(CreateTaskError::ListNotFound)));
    assert!(repository.tasks.lock().unwrap().is_empty());
}

#[tokio::test]
async fn persistence_failure_is_not_reported_as_missing_list() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    repository.unavailable = true;
    let result = CreateTask::new(repository.clone())
        .execute(test_user_id(), command(list_id, "Estudar"))
        .await;
    match result {
        Err(CreateTaskError::TaskRepository(error)) => assert_persistence_source(&error),
        other => panic!("falha de persistência deveria manter sua categoria: {other:?}"),
    }
    assert!(repository.tasks.lock().unwrap().is_empty());
}
