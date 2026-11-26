use toasty::Db;

use crate::{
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
    infra::database::turso::connection::open_database,
};

pub(super) async fn test_database() -> Db {
    open_database(":memory:")
        .await
        .expect("o banco em memória deveria abrir")
}

pub(super) async fn saved_task(description: Option<&str>) -> (Db, Task) {
    let database = test_database().await;
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Escola".to_string()).unwrap(),
    };
    TursoListRepository::new(database.clone())
        .save(&list)
        .await
        .expect("a lista de teste deveria ser salva");
    let task = Task {
        id: TaskId::new(),
        list_id: list.id,
        name: TaskName::try_from("Estudar Rust".to_string()).unwrap(),
        description: description.map(|text| TaskDescription::try_from(text.to_string()).unwrap()),
    };
    let outcome = TursoTaskRepository::new(database.clone())
        .save(&task)
        .await
        .expect("a tarefa de teste deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);
    (database, task)
}
