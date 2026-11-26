use thiserror::Error;

use crate::features::user::{
    app::interfaces::{
        password_hasher::{PasswordHasher, PasswordHasherError},
        user_repository::{SaveUserOutcome, UserRepository, UserRepositoryError},
    },
    domain::{
        user::User, user_email::UserEmail, user_id::UserId, user_name::UserName,
        user_password::UserPassword,
    },
};

pub struct SignUpCommand {
    pub name: UserName,
    pub email: UserEmail,
    pub password: UserPassword,
}

#[derive(Debug, Error)]
pub enum SignUpError {
    #[error("email já cadastrado")]
    EmailAlreadyExists,

    #[error(transparent)]
    PasswordHasher(#[from] PasswordHasherError),

    #[error(transparent)]
    UserRepository(#[from] UserRepositoryError),
}

pub struct SignUp<R, H> {
    repository: R,
    password_hasher: H,
}

impl<R: UserRepository, H: PasswordHasher> SignUp<R, H> {
    pub fn new(repository: R, password_hasher: H) -> Self {
        Self {
            repository,
            password_hasher,
        }
    }

    pub async fn execute(&self, command: SignUpCommand) -> Result<User, SignUpError> {
        let password_hash = self.password_hasher.hash(&command.password).await?;

        let user = User {
            id: UserId::new(),
            name: command.name,
            email: command.email,
            password_hash,
        };

        match self.repository.save(&user).await? {
            SaveUserOutcome::Created => Ok(user),
            SaveUserOutcome::EmailAlreadyExists => Err(SignUpError::EmailAlreadyExists),
        }
    }
}
