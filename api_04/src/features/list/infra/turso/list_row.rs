use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId, list_name::ListName},
};

#[derive(toasty::Model)]
#[table = "lists"]
pub struct ListRow {
    #[key]
    id: String,
    name: String,
    owner_id: String,
}

impl ListRow {
    pub(super) fn into_list(self) -> Result<List, ListRepositoryError> {
        let id: ListId = self
            .id
            .parse()
            .map_err(|error| ListRepositoryError::Persistence(Box::new(error)))?;
        let name = ListName::try_from(self.name)
            .map_err(|error| ListRepositoryError::Persistence(Box::new(error)))?;
        Ok(List { id, name })
    }
}
