use crate::features::task::{
    app::{
        interfaces::task_repository::TaskRepository,
        usecases::{list_tasks::ListTasks, tests::support::InMemoryTaskRepository},
    },
    domain::task::Task,
};

#[tokio::test]
async fn returns_empty_when_no_tasks_exist() {
    let usecase = ListTasks::new(InMemoryTaskRepository::default());

    assert!(usecase.execute().await.unwrap().is_empty());
}

#[tokio::test]
async fn returns_saved_tasks() {
    let repository = InMemoryTaskRepository::default();

    let first = Task::new("2".to_string(), "Revisar".to_string(), None).unwrap();

    let second = Task::new(
        "1".to_string(),
        "Estudar".to_string(),
        Some("Ler".to_string()),
    )
    .unwrap();

    repository.save(&first).await.unwrap();
    repository.save(&second).await.unwrap();

    let tasks = ListTasks::new(repository).execute().await.unwrap();

    assert_eq!(tasks.len(), 2);

    assert_eq!(tasks[0].id, "1");
    assert_eq!(tasks[0].name, "Estudar");
    assert_eq!(tasks[0].description, Some("Ler".to_string()));

    assert_eq!(tasks[1].id, "2");
    assert_eq!(tasks[1].description, None);
}

#[tokio::test]
async fn returns_repository_failure() {
    let repository = InMemoryTaskRepository {
        fail_on_find: true,
        ..Default::default()
    };

    let result = ListTasks::new(repository).execute().await;

    assert_eq!(result.unwrap_err(), "falha simulada ao listar tarefas");
}
