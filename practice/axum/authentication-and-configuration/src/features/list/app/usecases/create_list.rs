use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    features::user::domain::user_id::UserId,
};

pub struct CreateList<R> {
    repository: R,
}

impl<R: ListRepository> CreateList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        name: ListName,
    ) -> Result<List, ListRepositoryError> {
        let list = List {
            id: ListId::new(),
            name,
        };

        self.repository.save(owner_id, &list).await?;

        Ok(list)
    }
}
