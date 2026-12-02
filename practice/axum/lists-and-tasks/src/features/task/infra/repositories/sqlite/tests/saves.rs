use crate::{
    features::{
        list::{
            app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
            domain::list_id::ListId,
            infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
        },
        task::{
            app::interfaces::task_repository::{
                SaveTaskOutcome, TaskRepository, TaskRepositoryError,
            },
            domain::{task::Task, task_id::TaskId, task_name::TaskName},
            infra::repositories::sqlite::{
                sqlite_task_repository::SqliteTaskRepository,
                tests::support::{saved_task, test_database},
            },
        },
    },
    infra::database::sqlite::error::{QueryFailure, classify},
};

#[tokio::test]
async fn saving_duplicate_task_remains_a_constraint_error() {
    let (database, task) = saved_task(Some("Descrição original")).await;
    let repository = SqliteTaskRepository::new(database);

    assert!(matches!(
        repository.save(&task).await,
        Err(TaskRepositoryError::ConstraintViolation)
    ));

    let tasks = repository
        .find_by_list(task.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    assert_eq!(tasks.len(), 1);
    assert_eq!(tasks[0].description, task.description);
}

#[tokio::test]
async fn creating_task_after_list_deletion_returns_list_not_found() {
    let (database, task) = saved_task(None).await;
    let lists = SqliteListRepository::new(database.clone());
    let repository = SqliteTaskRepository::new(database.clone());

    assert_eq!(
        lists
            .delete(task.list_id)
            .await
            .expect("a lista deveria ser excluída"),
        DeleteListOutcome::Deleted
    );

    let result = repository
        .save(&Task {
            id: TaskId::new(),
            list_id: task.list_id,
            name: TaskName::try_from("Nova tarefa".to_string()).unwrap(),
            description: None,
        })
        .await
        .expect("a gravação condicional deveria funcionar");
    assert_eq!(result, SaveTaskOutcome::ListNotFound);
    let tasks = SqliteTaskRepository::new(database)
        .find_by_list(task.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar");
    assert!(tasks.is_none());
}

#[tokio::test]
async fn foreign_key_still_rejects_direct_insert_without_list() {
    let database = test_database().await;

    let result = sqlx::query("INSERT INTO tasks (id, list_id, name) VALUES (?1, ?2, ?3)")
        .bind(TaskId::new().to_string())
        .bind(ListId::new().to_string())
        .bind("Estudar")
        .execute(&database)
        .await;

    assert!(
        result
            .as_ref()
            .is_err_and(|error| matches!(classify(error), QueryFailure::Constraint))
    );
}

#[tokio::test]
async fn saves_task_with_description() {
    check_saved_description(Some("Ler sobre ownership\nFazer exercícios")).await;
}

#[tokio::test]
async fn saves_task_without_description() {
    check_saved_description(None).await;
}

#[tokio::test]
async fn save_reports_missing_list_without_inserting_task() {
    let database = test_database().await;
    let repository = SqliteTaskRepository::new(database.clone());
    let task = Task {
        id: TaskId::new(),
        list_id: ListId::new(),
        name: TaskName::try_from("Estudar".to_string()).expect("o nome deveria ser válido"),
        description: None,
    };
    assert_eq!(
        repository
            .save(&task)
            .await
            .expect("a gravação condicional deveria funcionar"),
        SaveTaskOutcome::ListNotFound
    );
    assert!(
        repository
            .find_by_list(task.list_id, Default::default())
            .await
            .expect("a consulta deveria funcionar")
            .is_none()
    );
    let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM tasks")
        .fetch_one(&database)
        .await
        .unwrap();
    assert_eq!(count, 0);
}

async fn check_saved_description(description: Option<&str>) {
    let (database, task) = saved_task(description).await;
    let (name, list_id, saved): (String, String, Option<String>) =
        sqlx::query_as("SELECT name, list_id, description FROM tasks WHERE id = ?1")
            .bind(task.id.to_string())
            .fetch_one(&database)
            .await
            .expect("a consulta deveria funcionar");
    assert_eq!(name, "Estudar Rust");
    assert_eq!(list_id, task.list_id.to_string());
    assert_eq!(saved.as_deref(), description);
}
