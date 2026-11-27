use crate::features::task::app::usecases::tests::support::{
    InMemoryTaskRepository, assert_persistence_source, task,
};
use crate::{
    features::user::domain::user_id::test_user_id,
    features::{
        list::domain::list_id::ListId, task::app::interfaces::task_repository::TaskRepository,
    },
    shared::pagination::Pagination,
};

use crate::features::task::app::usecases::list_tasks::{ListTasks, ListTasksError};

#[tokio::test]
async fn existing_list_without_tasks_returns_empty_page() {
    let list_id = ListId::new();
    let page = ListTasks::new(InMemoryTaskRepository::new(list_id))
        .execute(test_user_id(), list_id, Pagination::default())
        .await
        .unwrap();
    assert!(page.items.is_empty());
    assert!(!page.has_more);
}

#[tokio::test]
async fn applies_offset_and_detects_next_page() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let mut ids = Vec::new();
    for name in ["A", "B", "C"] {
        let task = task(list_id, name);
        repository.save(test_user_id(), &task).await.unwrap();
        ids.push(task.id);
    }
    let page = ListTasks::new(repository)
        .execute(test_user_id(), list_id, Pagination::new(1, 1).unwrap())
        .await
        .unwrap();
    assert_eq!(page.items.len(), 1);
    assert_eq!(page.items[0].id, ids[1]);
    assert!(page.has_more);
    assert_eq!(page.pagination.limit(), 1);
    assert_eq!(page.pagination.offset(), 1);
}

#[tokio::test]
async fn missing_list_is_a_business_error() {
    let result = ListTasks::new(InMemoryTaskRepository::new(ListId::new()))
        .execute(test_user_id(), ListId::new(), Pagination::default())
        .await;
    assert!(matches!(result, Err(ListTasksError::ListNotFound)));
}

#[tokio::test]
async fn persistence_failure_is_not_reported_as_missing_list() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    repository.unavailable = true;
    let result = ListTasks::new(repository)
        .execute(test_user_id(), list_id, Pagination::default())
        .await;
    match result {
        Err(ListTasksError::TaskRepository(error)) => assert_persistence_source(&error),
        other => panic!("falha de persistência deveria manter sua categoria: {other:?}"),
    }
}
