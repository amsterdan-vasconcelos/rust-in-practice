use toasty::sql;

use crate::features::task::infra::repositories::turso::tests::support::{
    saved_task, test_database,
};
use crate::{
    features::user::domain::user_id::test_user_id,
    features::{
        list::{
            app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
            domain::list_id::ListId,
            infra::repositories::turso::turso_list_repository::TursoListRepository,
        },
        task::{
            app::interfaces::task_repository::{
                SaveTaskOutcome, TaskRepository, TaskRepositoryError,
            },
            domain::{task::Task, task_id::TaskId, task_name::TaskName},
            infra::repositories::turso::turso_task_repository::TursoTaskRepository,
        },
    },
    infra::database::turso::connect,
};

#[tokio::test]
async fn saving_duplicate_task_remains_a_constraint_error() {
    let (database, task) = saved_task(Some("Descrição original")).await;
    let repository = TursoTaskRepository::new(database);

    assert!(matches!(
        repository.save(test_user_id(), &task).await,
        Err(TaskRepositoryError::ConstraintViolation(_))
    ));

    let tasks = repository
        .find_by_list(test_user_id(), task.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    assert_eq!(tasks.len(), 1);
    assert_eq!(tasks[0].description, task.description);
}

#[tokio::test]
async fn creating_task_after_list_deletion_returns_list_not_found() {
    let (database, task) = saved_task(None).await;
    let lists = TursoListRepository::new(database.clone());
    let repository = TursoTaskRepository::new(database.clone());

    assert_eq!(
        lists
            .delete(test_user_id(), task.list_id)
            .await
            .expect("a lista deveria ser excluída"),
        DeleteListOutcome::Deleted
    );

    let result = repository
        .save(
            test_user_id(),
            &Task {
                id: TaskId::new(),
                list_id: task.list_id,
                name: TaskName::try_from("Nova tarefa".to_string()).unwrap(),
                description: None,
            },
        )
        .await
        .expect("a gravação condicional deveria funcionar");
    assert_eq!(result, SaveTaskOutcome::ListNotFound);
    let tasks = TursoTaskRepository::new(database)
        .find_by_list(test_user_id(), task.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar");
    assert!(tasks.is_none());
}

#[tokio::test]
async fn foreign_key_still_rejects_direct_insert_without_list() {
    let database = test_database().await;
    let mut connection = connect(&database).await.expect("a conexão deveria abrir");

    let result = sql::statement("INSERT INTO tasks (id, list_id, name) VALUES (?1, ?2, ?3)")
        .bind(TaskId::new().to_string())
        .bind(ListId::new().to_string())
        .bind("Estudar")
        .exec(&mut connection)
        .await;

    assert!(result.as_ref().is_err_and(|error| matches!(
        crate::infra::database::turso::sql::classify(error),
        crate::infra::database::turso::sql::QueryFailure::Constraint
    )));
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
    let mut connection = database
        .connection()
        .await
        .expect("a conexão deveria abrir");
    let repository = TursoTaskRepository::new(database);
    let task = Task {
        id: TaskId::new(),
        list_id: ListId::new(),
        name: TaskName::try_from("Estudar".to_string()).expect("o nome deveria ser válido"),
        description: None,
    };
    assert_eq!(
        repository
            .save(test_user_id(), &task)
            .await
            .expect("a gravação condicional deveria funcionar"),
        SaveTaskOutcome::ListNotFound
    );
    assert!(
        repository
            .find_by_list(test_user_id(), task.list_id, Default::default())
            .await
            .expect("a consulta deveria funcionar")
            .is_none()
    );
    let rows = sql::query("SELECT COUNT(*) FROM tasks")
        .exec(&mut connection)
        .await
        .unwrap();
    assert_eq!(
        rows[0].as_record().unwrap()[0],
        toasty::stmt::Value::from(0_i64)
    );
}

async fn check_saved_description(description: Option<&str>) {
    let (database, task) = saved_task(description).await;
    let mut connection = database
        .connection()
        .await
        .expect("a conexão deveria abrir");
    let rows = sql::query("SELECT name, list_id, description FROM tasks WHERE id = ?1")
        .bind(task.id.to_string())
        .exec(&mut connection)
        .await
        .expect("a consulta deveria funcionar");
    assert_eq!(rows.len(), 1);
    let row = rows[0].as_record().unwrap();
    assert_eq!(
        row[0].as_str().expect("o nome deveria ser texto"),
        "Estudar Rust"
    );
    assert_eq!(
        row[1].as_str().expect("o ID deveria ser texto"),
        task.list_id.to_string()
    );
    let saved = &row[2];
    match description {
        Some(text) => assert_eq!(saved.as_str(), Some(text)),
        None => assert!(matches!(saved, toasty::stmt::Value::Null)),
    }
}
