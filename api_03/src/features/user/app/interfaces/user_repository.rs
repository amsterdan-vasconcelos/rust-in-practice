use crate::features::user::domain::{user::User, user_email::UserEmail};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum UserRepositoryError {
    #[error("o repositório de usuários está temporariamente ocupado")]
    Busy(#[source] Box<dyn std::error::Error + Send + Sync>),

    #[error("uma restrição de persistência foi violada")]
    ConstraintViolation(#[source] Box<dyn std::error::Error + Send + Sync>),

    #[error("não foi possível acessar o repositório de usuários")]
    Persistence(#[source] Box<dyn std::error::Error + Send + Sync>),
}

#[derive(Debug, PartialEq, Eq)]
pub enum SaveUserOutcome {
    Created,
    EmailAlreadyExists,
}

pub trait UserRepository {
    async fn save(&self, user: &User) -> Result<SaveUserOutcome, UserRepositoryError>;
    async fn find_by_email(&self, email: &UserEmail) -> Result<Option<User>, UserRepositoryError>;
}
