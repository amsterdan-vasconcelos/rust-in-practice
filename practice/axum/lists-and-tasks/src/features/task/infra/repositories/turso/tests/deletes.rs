use toasty::sql;

use crate::features::task::infra::repositories::turso::tests::support::{
    saved_task, test_database,
};
use crate::features::{
    list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
        infra::repositories::turso::turso_list_repository::TursoListRepository,
    },
    task::{
        app::interfaces::task_repository::{DeleteTaskOutcome, SaveTaskOutcome, TaskRepository},
        domain::{task::Task, task_id::TaskId, task_name::TaskName},
        infra::repositories::turso::turso_task_repository::TursoTaskRepository,
    },
};

#[tokio::test]
async fn deletes_only_requested_task_and_keeps_list() {
    let (database, first) = saved_task(None).await;
    let repository = TursoTaskRepository::new(database.clone());
    let second = Task {
        id: TaskId::new(),
        list_id: first.list_id,
        name: TaskName::try_from("Outra tarefa".to_string()).expect("o nome deveria ser válido"),
        description: None,
    };
    let outcome = repository
        .save(&second)
        .await
        .expect("a outra tarefa deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);

    assert_eq!(
        repository
            .delete(first.id)
            .await
            .expect("a exclusão deveria funcionar"),
        DeleteTaskOutcome::Deleted
    );

    assert_eq!(
        repository.delete(first.id).await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
    let remaining = repository
        .find_by_list(first.list_id, Default::default())
        .await
        .expect("a consulta deveria funcionar")
        .expect("a lista deveria existir");
    assert_eq!(remaining.len(), 1);
    assert_eq!(remaining[0].id, second.id);

    let lists = TursoListRepository::new(database);
    assert!(
        lists
            .find_by_id(first.list_id)
            .await
            .expect("a consulta da lista deveria funcionar")
            .is_some()
    );
}

#[tokio::test]
async fn missing_task_returns_not_found() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);
    assert_eq!(
        repository
            .delete(TaskId::new())
            .await
            .expect("a exclusão de ID inexistente deveria retornar sem erro"),
        DeleteTaskOutcome::NotFound
    );
}

#[tokio::test]
async fn deleting_list_cascades_to_tasks() {
    let (database, task) = saved_task(None).await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let lists = TursoListRepository::new(database.clone());
    assert_eq!(
        lists
            .delete(task.list_id)
            .await
            .expect("a lista deveria ser excluída"),
        DeleteListOutcome::Deleted
    );
    let rows = sql::query("SELECT id FROM tasks")
        .exec(&mut connection)
        .await
        .expect("a consulta deveria funcionar");
    assert!(rows.is_empty());
}
