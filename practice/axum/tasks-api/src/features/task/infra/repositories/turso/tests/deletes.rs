use crate::features::task::{
    app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository},
    domain::task::Task,
    infra::repositories::turso::{
        tests::support::test_database, turso_task_repository::TursoTaskRepository,
    },
};

#[tokio::test]
async fn deletes_only_requested_task() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    for id in ["1", "2"] {
        let task = Task::new(id.to_string(), "Estudar".to_string(), None).unwrap();

        repository.save(&task).await.unwrap();
    }

    assert_eq!(
        repository.delete("1").await.unwrap(),
        DeleteTaskOutcome::Deleted
    );

    let tasks = repository.find_all().await.unwrap();

    assert_eq!(tasks.len(), 1);
    assert_eq!(tasks[0].id, "2");

    assert_eq!(
        repository.delete("1").await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
}

#[tokio::test]
async fn missing_task_returns_not_found() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    assert_eq!(
        repository.delete("missing").await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
    assert!(repository.find_all().await.unwrap().is_empty());
}

#[tokio::test]
async fn returns_delete_failure() {
    let mut database = test_database().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database)
        .await
        .unwrap();

    let repository = TursoTaskRepository::new(database);

    assert_eq!(
        repository.delete("1").await.unwrap_err(),
        "não foi possível excluir a tarefa"
    );
}
