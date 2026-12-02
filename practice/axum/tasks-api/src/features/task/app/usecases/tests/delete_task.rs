use crate::features::task::{
    app::{
        interfaces::task_repository::{DeleteTaskOutcome, TaskRepository},
        usecases::{delete_task::DeleteTask, tests::support::InMemoryTaskRepository},
    },
    domain::task::Task,
};

async fn prepared_repository() -> InMemoryTaskRepository {
    let repository = InMemoryTaskRepository::default();

    for id in ["1", "2"] {
        let task = Task::new(id.to_string(), "Estudar".to_string(), None).unwrap();

        repository.save(&task).await.unwrap();
    }

    repository
}

#[tokio::test]
async fn deletes_only_requested_task() {
    let repository = prepared_repository().await;
    let usecase = DeleteTask::new(repository.clone());

    assert_eq!(
        usecase.execute("1".to_string()).await.unwrap(),
        DeleteTaskOutcome::Deleted
    );

    let tasks = repository.find_all().await.unwrap();

    assert_eq!(tasks.len(), 1);
    assert_eq!(tasks[0].id, "2");

    assert_eq!(
        usecase.execute("1".to_string()).await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
}

#[tokio::test]
async fn missing_task_returns_not_found_without_changing_others() {
    let repository = prepared_repository().await;
    let usecase = DeleteTask::new(repository.clone());

    assert_eq!(
        usecase.execute("missing".to_string()).await.unwrap(),
        DeleteTaskOutcome::NotFound
    );

    assert_eq!(repository.find_all().await.unwrap().len(), 2);
}

#[tokio::test]
async fn returns_repository_failure() {
    let repository = InMemoryTaskRepository {
        fail_on_delete: true,
        ..Default::default()
    };

    let result = DeleteTask::new(repository).execute("1".to_string()).await;

    assert_eq!(result.unwrap_err(), "falha simulada ao excluir a tarefa");
}
