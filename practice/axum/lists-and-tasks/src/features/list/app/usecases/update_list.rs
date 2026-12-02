use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError, UpdateListOutcome},
    domain::{list::List, list_id::ListId, list_name::ListName},
};

pub struct UpdateList<R> {
    repository: R,
}

impl<R: ListRepository> UpdateList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        id: ListId,
        name: ListName,
    ) -> Result<Option<List>, ListRepositoryError> {
        match self.repository.update_name(id, &name).await? {
            UpdateListOutcome::Updated => Ok(Some(List { id, name })),
            UpdateListOutcome::NotFound => Ok(None),
        }
    }
}
