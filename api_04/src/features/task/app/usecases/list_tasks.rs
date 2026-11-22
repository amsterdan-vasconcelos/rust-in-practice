use crate::{
    features::user::domain::user_id::UserId,
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::{TaskRepository, TaskRepositoryError},
            domain::task::Task,
        },
    },
    shared::pagination::{Page, Pagination},
};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum ListTasksError {
    #[error("lista não encontrada")]
    ListNotFound,

    #[error(transparent)]
    TaskRepository(#[from] TaskRepositoryError),
}

pub struct ListTasks<R> {
    repository: R,
}

impl<R: TaskRepository> ListTasks<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Page<Task>, ListTasksError> {
        let items = self
            .repository
            .find_by_list(owner_id, list_id, pagination)
            .await?
            .ok_or(ListTasksError::ListNotFound)?;
        Ok(Page::from_fetched(items, pagination))
    }
}
