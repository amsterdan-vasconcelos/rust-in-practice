use crate::features::task::app::usecases::tests::support::{InMemoryTaskRepository, task};
use crate::features::{
    list::domain::list_id::ListId,
    task::{
        app::interfaces::task_repository::{
            DeleteTaskOutcome, TaskRepository, TaskRepositoryError,
        },
        domain::task_id::TaskId,
    },
};

use crate::features::task::app::usecases::delete_task::DeleteTask;

#[tokio::test]
async fn deletes_only_requested_task_and_repeating_returns_not_found() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let first = task(list_id, "Primeira");
    let other = task(list_id, "Outra");
    repository.save(&first).await.unwrap();
    repository.save(&other).await.unwrap();
    let usecase = DeleteTask::new(repository.clone());
    assert_eq!(
        usecase.execute(first.id).await.unwrap(),
        DeleteTaskOutcome::Deleted
    );
    assert_eq!(
        usecase.execute(first.id).await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 1);
    assert_eq!(stored[0].id, other.id);
}

#[tokio::test]
async fn missing_task_returns_not_found_without_changing_others() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let other = task(list_id, "Outra");
    repository.save(&other).await.unwrap();
    assert_eq!(
        DeleteTask::new(repository.clone())
            .execute(TaskId::new())
            .await
            .unwrap(),
        DeleteTaskOutcome::NotFound
    );
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 1);
    assert_eq!(stored[0].id, other.id);
}

#[tokio::test]
async fn propagates_repository_failure_without_deleting() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    repository.save(&original).await.unwrap();
    repository.unavailable = true;
    let result = DeleteTask::new(repository.clone())
        .execute(original.id)
        .await;
    assert!(matches!(result, Err(TaskRepositoryError::Persistence)));
    assert_eq!(repository.tasks.lock().unwrap()[0].id, original.id);
}
