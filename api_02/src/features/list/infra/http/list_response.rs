use serde::Serialize;

use crate::features::list::domain::list::List;

#[derive(Serialize)]
pub struct ListResponse {
    id: String,
    name: String,
}

impl From<List> for ListResponse {
    fn from(list: List) -> Self {
        Self {
            id: list.id.to_string(),
            name: list.name.into_inner(),
        }
    }
}
