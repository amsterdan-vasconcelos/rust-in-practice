use crate::{
    app::router::router,
    app_state::AppState,
    features::{
        list::{
            app::interfaces::list_repository::ListRepository,
            domain::{list::List, list_id::ListId, list_name::ListName},
            infra::repositories::turso::turso_list_repository::TursoListRepository,
        },
        task::{
            app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository},
            domain::{task::Task, task_id::TaskId, task_name::TaskName},
            infra::repositories::turso::turso_task_repository::TursoTaskRepository,
        },
    },
    infra::database::turso::connection::open_database,
};

use axum::Router;
use serde_json::Value;

pub(super) async fn seeded_collections(count: usize) -> (Router, Vec<String>) {
    assert!(
        count >= 2,
        "a fixture de paginação precisa de pelo menos duas listas"
    );
    let database = open_database(":memory:")
        .await
        .expect("o banco deveria abrir");
    let lists = TursoListRepository::new(database.clone());
    let tasks = TursoTaskRepository::new(database.clone());
    let ids: Vec<_> = (0..count)
        .map(|i| format!("00000000-0000-4000-8000-{i:012x}"))
        .collect();
    for i in (0..count).rev() {
        lists
            .save(&List {
                id: ids[i].parse::<ListId>().expect("o ID deveria ser válido"),
                name: ListName::try_from(format!("Item {:03}", i / 2))
                    .expect("o nome deveria ser válido"),
            })
            .await
            .expect("a lista deveria ser salva");
    }
    for i in (0..count).rev() {
        let outcome = tasks
            .save(&Task {
                id: ids[i].parse::<TaskId>().expect("o ID deveria ser válido"),
                list_id: ids[0].parse().expect("o ID da lista deveria ser válido"),
                name: TaskName::try_from(format!("Item {:03}", i / 2))
                    .expect("o nome deveria ser válido"),
                description: None,
            })
            .await
            .expect("a tarefa deveria ser salva");
        assert_eq!(outcome, SaveTaskOutcome::Created);
    }
    let outcome = tasks
        .save(&Task {
            id: TaskId::new(),
            list_id: ids[1].parse().expect("o ID deveria ser válido"),
            name: TaskName::try_from("AAA de outra lista".to_string())
                .expect("o nome deveria ser válido"),
            description: None,
        })
        .await
        .expect("a tarefa de outra lista deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);
    (router(AppState::new(database)), ids)
}

pub(super) fn item_ids(page: &Value) -> Vec<String> {
    page["items"]
        .as_array()
        .expect("items deveria ser um array")
        .iter()
        .map(|item| {
            item["id"]
                .as_str()
                .expect("o ID deveria ser texto")
                .to_string()
        })
        .collect()
}
