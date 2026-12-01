use crate::{
    features::{
        list::{
            app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
            infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
        },
        task::{
            app::interfaces::task_repository::{
                DeleteTaskOutcome, SaveTaskOutcome, TaskRepository,
            },
            domain::{task::Task, task_id::TaskId, task_name::TaskName},
            infra::repositories::sqlite::{
                sqlite_task_repository::SqliteTaskRepository,
                tests::support::{saved_task, test_database},
            },
        },
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn deletes_only_requested_task_and_keeps_list() {
    let (database, first) = saved_task(None).await;
    let repository = SqliteTaskRepository::new(database.clone());
    let second = Task {
        id: TaskId::new(),
        list_id: first.list_id,
        name: TaskName::try_from("Outra tarefa".to_string()).expect("o nome deveria ser válido"),
        description: None,
    };
    let outcome = repository
        .save(test_user_id(), &second)
        .await
        .expect("a outra tarefa deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);

    assert_eq!(
        repository
            .delete(test_user_id(), first.id)
            .await
            .expect("a exclusão deveria funcionar"),
        DeleteTaskOutcome::Deleted
    );

    assert_eq!(
        repository.delete(test_user_id(), first.id).await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
    let remaining = repository
        .find_by_list(test_user_id(), first.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    assert_eq!(remaining.len(), 1);
    assert_eq!(remaining[0].id, second.id);

    let lists = SqliteListRepository::new(database);
    assert!(
        lists
            .find_by_id(test_user_id(), first.list_id)
            .await
            .expect("a consulta da lista deveria funcionar")
            .is_some()
    );
}

#[tokio::test]
async fn missing_task_returns_not_found() {
    let database = test_database().await;
    let repository = SqliteTaskRepository::new(database);
    assert_eq!(
        repository
            .delete(test_user_id(), TaskId::new())
            .await
            .expect("a exclusão de ID inexistente deveria retornar sem erro"),
        DeleteTaskOutcome::NotFound
    );
}

#[tokio::test]
async fn deleting_list_cascades_to_tasks() {
    let (database, task) = saved_task(None).await;
    let lists = SqliteListRepository::new(database.clone());
    assert_eq!(
        lists
            .delete(test_user_id(), task.list_id)
            .await
            .expect("a lista deveria ser excluída"),
        DeleteListOutcome::Deleted
    );
    let rows = sqlx::query("SELECT id FROM tasks")
        .fetch_all(&database)
        .await
        .expect("a consulta deveria funcionar");
    assert!(rows.is_empty());
}
