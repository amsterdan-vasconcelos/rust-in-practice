use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::list::List,
    },
    shared::pagination::{Page, Pagination},
};

pub struct ListLists<R> {
    repository: R,
}

impl<R: ListRepository> ListLists<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, pagination: Pagination) -> Result<Page<List>, ListRepositoryError> {
        Ok(Page::from_fetched(
            self.repository.find_all(pagination).await?,
            pagination,
        ))
    }
}
