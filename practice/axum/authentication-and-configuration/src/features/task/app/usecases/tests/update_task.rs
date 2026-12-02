use crate::{
    features::{
        list::domain::list_id::ListId,
        task::{
            app::{
                interfaces::task_repository::{DescriptionChange, TaskRepository},
                usecases::{
                    tests::support::{InMemoryTaskRepository, assert_persistence_source, task},
                    update_task::{UpdateTask, UpdateTaskCommand},
                },
            },
            domain::{task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
        },
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn updates_only_requested_task_and_preserves_identity() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    let other = task(list_id, "Outra");
    repository.save(test_user_id(), &original).await.unwrap();
    repository.save(test_user_id(), &other).await.unwrap();
    let updated = UpdateTask::new(repository.clone())
        .execute(
            test_user_id(),
            original.id,
            UpdateTaskCommand {
                name: TaskName::try_from("Revisar".to_string()).unwrap(),
                description: DescriptionChange::Set(
                    TaskDescription::try_from("Nova descrição".to_string()).unwrap(),
                ),
            },
        )
        .await
        .unwrap()
        .unwrap();
    assert_eq!(updated.id, original.id);
    assert_eq!(updated.list_id, list_id);
    assert_eq!(updated.name.as_str(), "Revisar");
    assert_eq!(
        updated.description.as_ref().map(|value| value.as_str()),
        Some("Nova descrição")
    );
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 2);
    assert_eq!(stored[0].name, updated.name);
    assert_eq!(stored[0].description, updated.description);
    assert_eq!(stored[1].id, other.id);
    assert_eq!(stored[1].name, other.name);
    assert_eq!(stored[1].description, other.description);
}

async fn check_description_change(change: DescriptionChange, expected: Option<&str>) {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    repository.save(test_user_id(), &original).await.unwrap();
    let updated = UpdateTask::new(repository.clone())
        .execute(
            test_user_id(),
            original.id,
            UpdateTaskCommand {
                name: TaskName::try_from("Revisar".to_string()).unwrap(),
                description: change,
            },
        )
        .await
        .unwrap()
        .unwrap();
    assert_eq!(updated.name.as_str(), "Revisar");
    assert_eq!(
        updated.description.as_ref().map(TaskDescription::as_str),
        expected
    );
    assert_eq!(
        repository.tasks.lock().unwrap()[0].description,
        updated.description
    );
}

#[tokio::test]
async fn removes_previous_description() {
    check_description_change(DescriptionChange::Clear, None).await;
}

#[tokio::test]
async fn keeps_previous_description_when_requested() {
    check_description_change(DescriptionChange::Keep, Some("Descrição")).await;
}

#[tokio::test]
async fn missing_task_returns_none_without_inserting() {
    let repository = InMemoryTaskRepository::new(ListId::new());
    let result = UpdateTask::new(repository.clone())
        .execute(
            test_user_id(),
            TaskId::new(),
            UpdateTaskCommand {
                name: TaskName::try_from("Nome".to_string()).unwrap(),
                description: DescriptionChange::Clear,
            },
        )
        .await
        .unwrap();
    assert!(result.is_none());
    assert!(repository.tasks.lock().unwrap().is_empty());
}

#[tokio::test]
async fn propagates_repository_failure_without_changing_task() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    repository.save(test_user_id(), &original).await.unwrap();
    repository.unavailable = true;
    let result = UpdateTask::new(repository.clone())
        .execute(
            test_user_id(),
            original.id,
            UpdateTaskCommand {
                name: TaskName::try_from("Novo".to_string()).unwrap(),
                description: DescriptionChange::Clear,
            },
        )
        .await;
    assert_persistence_source(&result.unwrap_err());
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 1);
    assert_eq!(stored[0].name, original.name);
    assert_eq!(stored[0].description, original.description);
}
