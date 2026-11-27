use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
    infra::repositories::turso::turso_task_repository::TursoTaskRepository,
};

use crate::features::task::infra::repositories::turso::tests::support::test_database;

async fn check_update(description: Option<String>) {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    for id in ["1", "2"] {
        let task = Task::new(
            id.to_string(),
            "Original".to_string(),
            Some("Descrição".to_string()),
        )
        .unwrap();

        repository.save(&task).await.unwrap();
    }

    let task = Task::new("1".to_string(), "Novo".to_string(), description.clone()).unwrap();

    assert_eq!(
        repository.update(&task).await.unwrap(),
        UpdateTaskOutcome::Updated
    );
    assert_eq!(
        repository.update(&task).await.unwrap(),
        UpdateTaskOutcome::Updated
    );

    let tasks = repository.find_all().await.unwrap();

    assert_eq!(tasks.len(), 2);

    let updated = tasks.iter().find(|task| task.id == "1").unwrap();

    assert_eq!(updated.name, "Novo");
    assert_eq!(updated.description, description);

    let other = tasks.iter().find(|task| task.id == "2").unwrap();

    assert_eq!(other.name, "Original");
    assert_eq!(other.description, Some("Descrição".to_string()));
}

#[tokio::test]
async fn updates_only_requested_task_and_supports_repeated_put() {
    check_update(Some("Nova descrição".to_string())).await;
}

#[tokio::test]
async fn removes_previous_description() {
    check_update(None).await;
}

#[tokio::test]
async fn missing_task_returns_not_found_without_inserting() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    let task = Task::new("missing".to_string(), "Nome".to_string(), None).unwrap();

    assert_eq!(
        repository.update(&task).await.unwrap(),
        UpdateTaskOutcome::NotFound
    );
    assert!(repository.find_all().await.unwrap().is_empty());
}

#[tokio::test]
async fn returns_update_failure() {
    let mut database = test_database().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database)
        .await
        .unwrap();

    let repository = TursoTaskRepository::new(database);

    let task = Task::new("1".to_string(), "Nome".to_string(), None).unwrap();

    assert_eq!(
        repository.update(&task).await.unwrap_err(),
        "não foi possível atualizar a tarefa"
    );
}
