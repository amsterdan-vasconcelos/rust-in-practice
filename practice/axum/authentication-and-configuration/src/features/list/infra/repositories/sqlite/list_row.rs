use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId, list_name::ListName},
};

#[derive(sqlx::FromRow)]
pub struct ListRow {
    id: String,
    name: String,
}

impl ListRow {
    pub fn into_list(self) -> Result<List, ListRepositoryError> {
        let id: ListId = self
            .id
            .parse()
            .map_err(|error| ListRepositoryError::Persistence(Box::new(error)))?;
        let name = ListName::try_from(self.name)
            .map_err(|error| ListRepositoryError::Persistence(Box::new(error)))?;
        Ok(List { id, name })
    }
}
