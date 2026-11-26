use crate::{
    features::list::domain::{list::List, list_id::ListId, list_name::ListName},
    shared::pagination::Pagination,
};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum ListRepositoryError {
    #[error("o repositório de listas está temporariamente ocupado")]
    Busy,

    #[error("uma restrição de persistência foi violada")]
    ConstraintViolation,

    #[error("não foi possível acessar o repositório de listas")]
    Persistence,
}

#[derive(Debug, PartialEq, Eq)]
pub enum UpdateListOutcome {
    Updated,
    NotFound,
}

#[derive(Debug, PartialEq, Eq)]
pub enum DeleteListOutcome {
    Deleted,
    NotFound,
}

pub trait ListRepository {
    async fn save(&self, list: &List) -> Result<(), ListRepositoryError>;

    /// Retorna até limit + 1 registros para detectar a existência de outra página.
    async fn find_all(&self, pagination: Pagination) -> Result<Vec<List>, ListRepositoryError>;

    async fn find_by_id(&self, id: ListId) -> Result<Option<List>, ListRepositoryError>;

    async fn update_name(
        &self,
        id: ListId,
        name: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError>;

    async fn delete(&self, id: ListId) -> Result<DeleteListOutcome, ListRepositoryError>;
}
