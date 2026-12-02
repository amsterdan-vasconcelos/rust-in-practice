use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    features::user::domain::user_id::UserId,
    shared::pagination::Pagination,
};

pub struct FailingListRepository;

fn persistence_error() -> ListRepositoryError {
    ListRepositoryError::Persistence(Box::new(std::io::Error::other("falha simulada")))
}

pub fn assert_persistence_source(error: &ListRepositoryError) {
    assert!(matches!(error, ListRepositoryError::Persistence(_)));
    let source = std::error::Error::source(error).expect("a causa deveria ser preservada");
    assert_eq!(
        source
            .downcast_ref::<std::io::Error>()
            .expect("o tipo da causa deveria ser preservado")
            .to_string(),
        "falha simulada"
    );
}

impl ListRepository for FailingListRepository {
    async fn save(&self, _: UserId, _: &List) -> Result<(), ListRepositoryError> {
        Err(persistence_error())
    }

    async fn find_all(&self, _: UserId, _: Pagination) -> Result<Vec<List>, ListRepositoryError> {
        Err(persistence_error())
    }

    async fn find_by_id(&self, _: UserId, _: ListId) -> Result<Option<List>, ListRepositoryError> {
        Err(persistence_error())
    }

    async fn update_name(
        &self,
        _: UserId,
        _: ListId,
        _: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        Err(persistence_error())
    }

    async fn delete(&self, _: UserId, _: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        Err(persistence_error())
    }
}
