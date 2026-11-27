use crate::features::user::app::usecases::tests::support::{
    FakePasswordHasher, InMemoryUserRepository, TEST_HASH, assert_original_source, command,
};

use crate::features::user::app::usecases::sign_up::{SignUp, SignUpError};

#[tokio::test]
async fn creates_user_saving_hash_and_preserving_password_spaces() {
    let repository = InMemoryUserRepository::default();
    let hasher = FakePasswordHasher::default();

    let usecase = SignUp::new(repository.clone(), hasher.clone());
    let password = "  senha-de-teste  ";

    let user = usecase
        .execute(command("  Maria@Example.COM  ", password))
        .await
        .expect("o cadastro deveria funcionar");

    assert_eq!(user.name.as_str(), "Maria Silva");
    assert_eq!(user.email.as_str(), "maria@example.com");
    assert_eq!(user.password_hash.as_str(), TEST_HASH);
    assert_ne!(user.password_hash.as_str(), password);

    assert_eq!(
        *hasher.passwords.lock().unwrap(),
        vec![password.to_string()]
    );

    let users = repository.users.lock().unwrap();

    assert_eq!(users.len(), 1);
    assert_eq!(users[0].id, user.id);
    assert_eq!(users[0].name, user.name);
    assert_eq!(users[0].email, user.email);
    assert_eq!(users[0].password_hash.as_str(), TEST_HASH);
}

#[tokio::test]
async fn duplicate_email_preserves_existing_user() {
    let repository = InMemoryUserRepository::default();

    let usecase = SignUp::new(repository.clone(), FakePasswordHasher::default());

    let first = usecase
        .execute(command("maria@example.com", "primeira-senha"))
        .await
        .expect("o primeiro cadastro deveria funcionar");

    let mut duplicate = command("  MARIA@EXAMPLE.COM  ", "segunda-senha");
    duplicate.name = "Outra pessoa".to_string().try_into().unwrap();

    let result = usecase.execute(duplicate).await;

    assert!(matches!(result, Err(SignUpError::EmailAlreadyExists)));

    let users = repository.users.lock().unwrap();

    assert_eq!(users.len(), 1);
    assert_eq!(users[0].id, first.id);
    assert_eq!(users[0].name, first.name);
    assert_eq!(users[0].email, first.email);
    assert_eq!(
        users[0].password_hash.as_str(),
        first.password_hash.as_str()
    );
}

#[tokio::test]
async fn hashing_failure_does_not_save_user_and_preserves_source() {
    let repository = InMemoryUserRepository::default();

    let hasher = FakePasswordHasher {
        fail: true,
        ..Default::default()
    };

    let usecase = SignUp::new(repository.clone(), hasher);

    let error = usecase
        .execute(command("maria@example.com", "senha-de-teste"))
        .await
        .err()
        .expect("o hash deveria falhar");

    let SignUpError::PasswordHasher(error) = error else {
        panic!("a falha deveria vir do componente de hash");
    };

    assert_original_source(&error, "falha simulada no hash");
    assert!(repository.users.lock().unwrap().is_empty());
}

#[tokio::test]
async fn repository_failure_is_not_reported_as_duplicate_email() {
    let repository = InMemoryUserRepository {
        unavailable: true,
        ..Default::default()
    };

    let usecase = SignUp::new(repository.clone(), FakePasswordHasher::default());

    let error = usecase
        .execute(command("maria@example.com", "senha-de-teste"))
        .await
        .err()
        .expect("a persistência deveria falhar");

    let SignUpError::UserRepository(error) = error else {
        panic!("a falha deveria vir do repositório");
    };

    assert_original_source(&error, "falha simulada no repositório");
    assert!(repository.users.lock().unwrap().is_empty());
}
