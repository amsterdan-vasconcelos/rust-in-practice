use crate::{
    features::{
        list::domain::list_id::ListId,
        task::{
            app::{
                interfaces::task_repository::{DeleteTaskOutcome, TaskRepository},
                usecases::{
                    delete_task::DeleteTask,
                    tests::support::{InMemoryTaskRepository, assert_persistence_source, task},
                },
            },
            domain::task_id::TaskId,
        },
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn deletes_only_requested_task_and_repeating_returns_not_found() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let first = task(list_id, "Primeira");
    let other = task(list_id, "Outra");
    repository.save(test_user_id(), &first).await.unwrap();
    repository.save(test_user_id(), &other).await.unwrap();
    let usecase = DeleteTask::new(repository.clone());
    assert_eq!(
        usecase.execute(test_user_id(), first.id).await.unwrap(),
        DeleteTaskOutcome::Deleted
    );
    assert_eq!(
        usecase.execute(test_user_id(), first.id).await.unwrap(),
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
    repository.save(test_user_id(), &other).await.unwrap();
    assert_eq!(
        DeleteTask::new(repository.clone())
            .execute(test_user_id(), TaskId::new())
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
    repository.save(test_user_id(), &original).await.unwrap();
    repository.unavailable = true;
    let result = DeleteTask::new(repository.clone())
        .execute(test_user_id(), original.id)
        .await;
    assert_persistence_source(&result.unwrap_err());
    assert_eq!(repository.tasks.lock().unwrap()[0].id, original.id);
}
