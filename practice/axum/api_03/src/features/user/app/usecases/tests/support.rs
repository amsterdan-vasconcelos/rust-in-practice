use std::sync::{Arc, Mutex};

use crate::features::user::{
    app::{
        interfaces::{
            password_hasher::{PasswordHasher, PasswordHasherError, PasswordVerification},
            user_repository::{SaveUserOutcome, UserRepository, UserRepositoryError},
        },
        usecases::sign_up::SignUpCommand,
    },
    domain::{
        user::User, user_email::UserEmail, user_name::UserName, user_password::UserPassword,
        user_password_hash::UserPasswordHash,
    },
};

pub const TEST_HASH: &str = "hash-falso-usado-apenas-nos-testes";

#[derive(Clone, Default)]
pub struct InMemoryUserRepository {
    pub users: Arc<Mutex<Vec<User>>>,
    pub unavailable: bool,
}

impl UserRepository for InMemoryUserRepository {
    async fn save(&self, user: &User) -> Result<SaveUserOutcome, UserRepositoryError> {
        if self.unavailable {
            return Err(UserRepositoryError::Persistence(Box::new(
                std::io::Error::other("falha simulada no repositório"),
            )));
        }

        let mut users = self.users.lock().unwrap();

        if users.iter().any(|saved| saved.email == user.email) {
            return Ok(SaveUserOutcome::EmailAlreadyExists);
        }

        users.push(user.clone());

        Ok(SaveUserOutcome::Created)
    }

    async fn find_by_email(&self, email: &UserEmail) -> Result<Option<User>, UserRepositoryError> {
        if self.unavailable {
            return Err(UserRepositoryError::Persistence(Box::new(
                std::io::Error::other("falha simulada no repositório"),
            )));
        }

        let users = self.users.lock().unwrap();

        Ok(users.iter().find(|user| &user.email == email).cloned())
    }
}

#[derive(Clone, Default)]
pub struct FakePasswordHasher {
    pub passwords: Arc<Mutex<Vec<String>>>,
    pub fail: bool,
}

impl PasswordHasher for FakePasswordHasher {
    async fn hash(&self, password: &UserPassword) -> Result<UserPasswordHash, PasswordHasherError> {
        self.passwords
            .lock()
            .unwrap()
            .push(password.as_str().to_string());

        if self.fail {
            return Err(PasswordHasherError::Hash(Box::new(std::io::Error::other(
                "falha simulada no hash",
            ))));
        }

        Ok(UserPasswordHash::try_from(TEST_HASH.to_string())
            .expect("o hash falso de teste deveria ser não vazio"))
    }

    async fn verify(
        &self,
        _password: &UserPassword,
        _stored_hash: &UserPasswordHash,
    ) -> Result<PasswordVerification, PasswordHasherError> {
        Err(PasswordHasherError::Verify(Box::new(
            std::io::Error::other("este fake só gera hashes de teste"),
        )))
    }
}

pub fn command(email: &str, password: &str) -> SignUpCommand {
    SignUpCommand {
        name: UserName::try_from("  Maria Silva  ".to_string()).unwrap(),
        email: UserEmail::try_from(email.to_string()).unwrap(),
        password: UserPassword::try_from(password.to_string())
            .expect("a senha do comando de teste deveria ser válida"),
    }
}

pub fn assert_original_source(error: &dyn std::error::Error, message: &str) {
    let source = error.source().expect("a causa deveria ser preservada");

    let source = source
        .downcast_ref::<std::io::Error>()
        .expect("a causa deveria preservar seu tipo original");

    assert_eq!(source.to_string(), message);
}
