use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    shared::pagination::Pagination,
};
use std::sync::Mutex;

#[derive(Default)]
pub(super) struct InMemoryListRepository {
    pub(super) lists: Mutex<Vec<List>>,
}

impl ListRepository for InMemoryListRepository {
    async fn save(&self, list: &List) -> Result<(), ListRepositoryError> {
        let mut lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");

        lists.push(list.clone());

        Ok(())
    }

    async fn find_all(&self, pagination: Pagination) -> Result<Vec<List>, ListRepositoryError> {
        let lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        let mut sorted: Vec<_> = lists.iter().collect();
        sorted.sort_by(|left, right| {
            (left.name.as_str(), left.id.to_string())
                .cmp(&(right.name.as_str(), right.id.to_string()))
        });
        Ok(sorted
            .into_iter()
            .skip(pagination.offset() as usize)
            .take(pagination.fetch_limit() as usize)
            .cloned()
            .collect())
    }

    async fn find_by_id(&self, id: ListId) -> Result<Option<List>, ListRepositoryError> {
        let lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        Ok(lists.iter().find(|list| list.id == id).cloned())
    }

    async fn update_name(
        &self,
        id: ListId,
        name: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        let mut lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        let Some(list) = lists.iter_mut().find(|list| list.id == id) else {
            return Ok(UpdateListOutcome::NotFound);
        };
        list.name = name.clone();
        Ok(UpdateListOutcome::Updated)
    }

    async fn delete(&self, id: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        let mut lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        let Some(index) = lists.iter().position(|list| list.id == id) else {
            return Ok(DeleteListOutcome::NotFound);
        };
        lists.remove(index);
        Ok(DeleteListOutcome::Deleted)
    }
}

pub(super) struct FailingListRepository;

impl ListRepository for FailingListRepository {
    async fn find_all(&self, _: Pagination) -> Result<Vec<List>, ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }

    async fn find_by_id(&self, _: ListId) -> Result<Option<List>, ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }

    async fn update_name(
        &self,
        _: ListId,
        _: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }

    async fn delete(&self, _: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }

    async fn save(&self, _list: &List) -> Result<(), ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }
}
