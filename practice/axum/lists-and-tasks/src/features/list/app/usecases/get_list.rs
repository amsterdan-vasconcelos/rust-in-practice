use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId},
};

pub struct GetList<R> {
    repository: R,
}

impl<R: ListRepository> GetList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: ListId) -> Result<Option<List>, ListRepositoryError> {
        self.repository.find_by_id(id).await
    }
}
