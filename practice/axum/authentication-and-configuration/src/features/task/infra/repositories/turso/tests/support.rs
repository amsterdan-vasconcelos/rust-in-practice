use toasty::Db;

use crate::{
    features::user::domain::user_id::test_user_id,
    features::{
        list::{
            app::interfaces::list_repository::ListRepository,
            domain::{list::List, list_id::ListId, list_name::ListName},
            infra::repositories::turso::turso_list_repository::TursoListRepository,
        },
        task::{
            app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository},
            domain::{
                task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
            },
            infra::repositories::turso::turso_task_repository::TursoTaskRepository,
        },
    },
};

pub(super) use crate::infra::database::turso::test_support::owned_test_database as test_database;

pub(super) async fn saved_task(description: Option<&str>) -> (Db, Task) {
    let database = test_database().await;
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Escola".to_string()).unwrap(),
    };
    TursoListRepository::new(database.clone())
        .save(test_user_id(), &list)
        .await
        .expect("a lista de teste deveria ser salva");
    let task = Task {
        id: TaskId::new(),
        list_id: list.id,
        name: TaskName::try_from("Estudar Rust".to_string()).unwrap(),
        description: description.map(|text| TaskDescription::try_from(text.to_string()).unwrap()),
    };
    let outcome = TursoTaskRepository::new(database.clone())
        .save(test_user_id(), &task)
        .await
        .expect("a tarefa de teste deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);
    (database, task)
}
