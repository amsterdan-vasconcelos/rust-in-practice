use thiserror::Error;

use crate::features::user::{
    app::interfaces::{
        password_hasher::{PasswordHasher, PasswordHasherError, PasswordVerification},
        user_repository::{UserRepository, UserRepositoryError},
    },
    domain::{
        user_email::UserEmail, user_id::UserId, user_password::UserPassword,
        user_password_hash::UserPasswordHash,
    },
};

pub struct SignInCommand {
    pub email: UserEmail,
    pub password: UserPassword,
}

#[derive(Debug, Error)]
pub enum SignInError {
    #[error("email ou senha inválidos")]
    InvalidCredentials,

    #[error(transparent)]
    UserRepository(#[from] UserRepositoryError),

    #[error(transparent)]
    PasswordHasher(#[from] PasswordHasherError),
}

pub struct SignIn<R, H> {
    repository: R,
    password_hasher: H,
    fallback_hash: UserPasswordHash,
}

impl<R: UserRepository, H: PasswordHasher> SignIn<R, H> {
    pub fn new(repository: R, password_hasher: H, fallback_hash: UserPasswordHash) -> Self {
        Self {
            repository,
            password_hasher,
            fallback_hash,
        }
    }

    pub async fn execute(&self, command: SignInCommand) -> Result<UserId, SignInError> {
        let user = self.repository.find_by_email(&command.email).await?;
        // Verifique a senha também quando o email não estiver cadastrado.
        let hash = user
            .as_ref()
            .map_or(&self.fallback_hash, |user| &user.password_hash);
        let verification = self.password_hasher.verify(&command.password, hash).await?;

        match (user, verification) {
            (Some(user), PasswordVerification::Matches) => Ok(user.id),
            _ => Err(SignInError::InvalidCredentials),
        }
    }
}
