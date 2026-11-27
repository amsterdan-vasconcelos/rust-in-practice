use toasty::{schema::Load, sql};

use crate::features::user::infra::repositories::turso::tests::support::{
    assert_turso_cause, test_database, user,
};

use crate::features::user::{
    app::interfaces::user_repository::{UserRepository, UserRepositoryError},
    domain::{
        user_email::{UserEmail, UserEmailError},
        user_id::UserId,
        user_name::UserNameError,
        user_password_hash::UserPasswordHashError,
    },
    infra::repositories::turso::{turso_user_repository::TursoUserRepository, user_row::UserRow},
};

#[tokio::test]
async fn finds_user_by_normalized_email_with_hash() {
    let pool = test_database().await;
    let repository = TursoUserRepository::new(pool);

    let first = user("maria@example.com");
    let other = user("outra@example.com");

    repository.save(&first).await.unwrap();
    repository.save(&other).await.unwrap();

    let email = UserEmail::try_from("  MARIA@EXAMPLE.COM  ".to_string()).unwrap();

    let found = repository.find_by_email(&email).await.unwrap().unwrap();

    assert_eq!(found.id, first.id);
    assert_eq!(found.name, first.name);
    assert_eq!(found.email, first.email);
    assert_eq!(found.password_hash.as_str(), first.password_hash.as_str());
}

#[tokio::test]
async fn missing_email_returns_none() {
    let pool = test_database().await;
    let repository = TursoUserRepository::new(pool);

    let email = UserEmail::try_from("missing@example.com".to_string()).unwrap();

    assert!(repository.find_by_email(&email).await.unwrap().is_none());
}

#[tokio::test]
async fn rejects_invalid_stored_fields_preserving_their_causes() {
    for field in ["id", "name", "email", "password_hash"] {
        let pool = test_database().await;
        let mut connection = pool.connection().await.unwrap();
        let id = UserId::new().to_string();

        let (id, name, email, hash) = match field {
            "id" => ("invalid-id", "Maria", "maria@example.com", "hash-de-teste"),
            "name" => (id.as_str(), " ", "maria@example.com", "hash-de-teste"),
            "email" => (id.as_str(), "Maria", "invalid-email", "hash-de-teste"),
            _ => (id.as_str(), "Maria", "maria@example.com", " "),
        };

        sql::statement(
            "INSERT INTO users (id, name, email, password_hash) VALUES (?1, ?2, ?3, ?4)",
        )
        .bind(id)
        .bind(name)
        .bind(email)
        .bind(hash)
        .exec(&mut connection)
        .await
        .unwrap();

        let repository = TursoUserRepository::new(pool);

        // O email inválido não pode ser construído como UserEmail.
        // Nesse caso, exercitamos diretamente o conversor de linhas.
        let error = if field == "email" {
            let rows = sql::query("SELECT id, name, email, password_hash FROM users")
                .exec(&mut connection)
                .await
                .unwrap();

            let row = rows.into_iter().next().unwrap();

            UserRow::load(row)
                .unwrap()
                .into_user()
                .err()
                .expect("a linha deveria ser rejeitada")
        } else {
            let email = UserEmail::try_from("maria@example.com".to_string()).unwrap();

            repository
                .find_by_email(&email)
                .await
                .err()
                .expect("a linha deveria ser rejeitada")
        };

        assert!(matches!(error, UserRepositoryError::Persistence(_)));

        let source = std::error::Error::source(&error).unwrap();

        match field {
            "id" => assert!(source.is::<uuid::Error>()),
            "name" => assert!(source.is::<UserNameError>()),
            "email" => assert!(source.is::<UserEmailError>()),
            _ => assert!(source.is::<UserPasswordHashError>()),
        }
    }
}

#[tokio::test]
async fn query_failure_is_not_reported_as_missing_user() {
    let pool = test_database().await;

    let mut connection = pool.connection().await.unwrap();
    sql::statement("DROP TABLE users")
        .exec(&mut connection)
        .await
        .unwrap();

    let repository = TursoUserRepository::new(pool);

    let email = UserEmail::try_from("maria@example.com".to_string()).unwrap();

    let error = repository
        .find_by_email(&email)
        .await
        .err()
        .expect("a consulta deveria falhar");

    assert!(matches!(error, UserRepositoryError::Persistence(_)));

    assert_turso_cause(&error);
}
