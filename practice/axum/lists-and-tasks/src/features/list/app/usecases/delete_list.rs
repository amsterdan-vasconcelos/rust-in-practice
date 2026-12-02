use crate::features::list::{
    app::interfaces::list_repository::{DeleteListOutcome, ListRepository, ListRepositoryError},
    domain::list_id::ListId,
};

pub struct DeleteList<R> {
    repository: R,
}

impl<R: ListRepository> DeleteList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        self.repository.delete(id).await
    }
}
