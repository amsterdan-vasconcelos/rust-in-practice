use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError,
        },
        domain::list_id::ListId,
    },
    features::user::domain::user_id::UserId,
};

pub struct DeleteList<R> {
    repository: R,
}

impl<R: ListRepository> DeleteList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        id: ListId,
    ) -> Result<DeleteListOutcome, ListRepositoryError> {
        self.repository.delete(owner_id, id).await
    }
}
