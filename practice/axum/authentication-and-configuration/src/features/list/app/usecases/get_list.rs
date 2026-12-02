use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::{list::List, list_id::ListId},
    },
    features::user::domain::user_id::UserId,
};

pub struct GetList<R> {
    repository: R,
}

impl<R: ListRepository> GetList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        id: ListId,
    ) -> Result<Option<List>, ListRepositoryError> {
        self.repository.find_by_id(owner_id, id).await
    }
}
