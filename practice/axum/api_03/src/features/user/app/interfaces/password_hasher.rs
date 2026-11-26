use thiserror::Error;

use crate::features::user::domain::{
    user_password::UserPassword, user_password_hash::UserPasswordHash,
};

#[derive(Debug, PartialEq, Eq)]
pub enum PasswordVerification {
    Matches,
    DoesNotMatch,
}

#[derive(Debug, Error)]
pub enum PasswordHasherError {
    #[error("não foi possível gerar o hash da senha")]
    Hash(#[source] Box<dyn std::error::Error + Send + Sync>),

    #[error("não foi possível verificar a senha")]
    Verify(#[source] Box<dyn std::error::Error + Send + Sync>),
}

pub trait PasswordHasher {
    async fn hash(&self, password: &UserPassword) -> Result<UserPasswordHash, PasswordHasherError>;

    async fn verify(
        &self,
        password: &UserPassword,
        stored_hash: &UserPasswordHash,
    ) -> Result<PasswordVerification, PasswordHasherError>;
}
