use std::sync::{Arc, Mutex};

use crate::features::user::{
    app::{
        interfaces::{
            password_hasher::{PasswordHasher, PasswordHasherError, PasswordVerification},
            user_repository::{SaveUserOutcome, UserRepository, UserRepositoryError},
        },
        usecases::{
            sign_in::{SignIn, SignInCommand, SignInError},
            tests::support::{
                FakePasswordHasher, InMemoryUserRepository, TEST_HASH, assert_original_source,
            },
        },
    },
    domain::{
        user::User, user_email::UserEmail, user_id::UserId, user_name::UserName,
        user_password::UserPassword, user_password_hash::UserPasswordHash,
    },
};

const EMAIL: &str = "maria@example.com";
const PASSWORD: &str = "  senha-de-teste  ";
const FALLBACK_HASH: &str = "hash-ficticio-para-email-desconhecido";

#[derive(Clone, Default)]
struct FakePasswordVerifier {
    verified_hashes: Arc<Mutex<Vec<String>>>,
}

impl PasswordHasher for FakePasswordVerifier {
    async fn hash(&self, _: &UserPassword) -> Result<UserPasswordHash, PasswordHasherError> {
        panic!("o login deveria chamar verify")
    }

    async fn verify(
        &self,
        password: &UserPassword,
        stored_hash: &UserPasswordHash,
    ) -> Result<PasswordVerification, PasswordHasherError> {
        self.verified_hashes
            .lock()
            .unwrap()
            .push(stored_hash.as_str().to_string());

        Ok(if password.as_str() == PASSWORD {
            PasswordVerification::Matches
        } else {
            PasswordVerification::DoesNotMatch
        })
    }
}

fn fallback_hash() -> UserPasswordHash {
    UserPasswordHash::try_from(FALLBACK_HASH.to_string()).unwrap()
}

fn command(email: &str, password: &str) -> SignInCommand {
    SignInCommand {
        email: UserEmail::try_from(email.to_string()).unwrap(),
        password: UserPassword::try_from(password.to_string()).unwrap(),
    }
}

async fn repository_with_user() -> (InMemoryUserRepository, UserId) {
    let repository = InMemoryUserRepository::default();
    let user = User {
        id: UserId::new(),
        name: UserName::try_from("Maria Silva".to_string()).unwrap(),
        email: UserEmail::try_from(EMAIL.to_string()).unwrap(),
        password_hash: UserPasswordHash::try_from(TEST_HASH.to_string()).unwrap(),
    };

    assert_eq!(
        repository.save(&user).await.unwrap(),
        SaveUserOutcome::Created
    );

    (repository, user.id)
}

#[tokio::test]
async fn returns_user_id_for_valid_credentials() {
    let (repository, user_id) = repository_with_user().await;
    let verifier = FakePasswordVerifier::default();
    let sign_in = SignIn::new(repository, verifier.clone(), fallback_hash());

    let id = sign_in
        .execute(command("  MARIA@EXAMPLE.COM  ", PASSWORD))
        .await
        .unwrap();

    assert_eq!(id, user_id);
    assert_eq!(*verifier.verified_hashes.lock().unwrap(), [TEST_HASH]);
}

#[tokio::test]
async fn rejects_wrong_password() {
    let (repository, _) = repository_with_user().await;
    let verifier = FakePasswordVerifier::default();
    let sign_in = SignIn::new(repository, verifier.clone(), fallback_hash());

    let error = sign_in
        .execute(command(EMAIL, "senha-de-teste"))
        .await
        .unwrap_err();

    assert!(matches!(error, SignInError::InvalidCredentials));
    assert_eq!(*verifier.verified_hashes.lock().unwrap(), [TEST_HASH]);
}

#[tokio::test]
async fn rejects_unknown_email() {
    let (repository, _) = repository_with_user().await;
    let verifier = FakePasswordVerifier::default();
    let sign_in = SignIn::new(repository, verifier.clone(), fallback_hash());

    // A senha coincide com a aceita pelo fake, mas o email não existe.
    let error = sign_in
        .execute(command("outra@example.com", PASSWORD))
        .await
        .unwrap_err();

    assert!(matches!(error, SignInError::InvalidCredentials));
    assert_eq!(*verifier.verified_hashes.lock().unwrap(), [FALLBACK_HASH]);
}

#[tokio::test]
async fn preserves_repository_failure() {
    let repository = InMemoryUserRepository {
        unavailable: true,
        ..Default::default()
    };
    let sign_in = SignIn::new(repository, FakePasswordVerifier::default(), fallback_hash());

    let error = sign_in.execute(command(EMAIL, PASSWORD)).await.unwrap_err();
    let SignInError::UserRepository(error @ UserRepositoryError::Persistence(_)) = error else {
        panic!("a falha deveria vir do repositório");
    };

    assert_original_source(&error, "falha simulada no repositório");
}

#[tokio::test]
async fn preserves_verification_failure() {
    let (repository, _) = repository_with_user().await;
    let sign_in = SignIn::new(repository, FakePasswordHasher::default(), fallback_hash());

    let error = sign_in.execute(command(EMAIL, PASSWORD)).await.unwrap_err();
    let SignInError::PasswordHasher(error @ PasswordHasherError::Verify(_)) = error else {
        panic!("a falha deveria vir do verificador");
    };

    assert_original_source(&error, "este fake só gera hashes de teste");
}
