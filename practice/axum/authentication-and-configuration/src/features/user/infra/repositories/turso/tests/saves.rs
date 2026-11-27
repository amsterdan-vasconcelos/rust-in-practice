use toasty::sql;

use crate::features::user::infra::repositories::turso::tests::support::{
    assert_turso_cause, test_database, user,
};

use crate::features::user::{
    app::interfaces::user_repository::{SaveUserOutcome, UserRepository, UserRepositoryError},
    infra::repositories::turso::turso_user_repository::TursoUserRepository,
};

#[tokio::test]
async fn saves_all_user_columns() {
    let pool = test_database().await;
    let mut connection = pool.connection().await.unwrap();
    let repository = TursoUserRepository::new(pool);
    let user = user("  MARIA@EXAMPLE.COM  ");

    assert_eq!(
        repository.save(&user).await.unwrap(),
        SaveUserOutcome::Created
    );

    let rows = sql::query("SELECT id, name, email, password_hash FROM users")
        .exec(&mut connection)
        .await
        .unwrap();

    assert_eq!(rows.len(), 1);
    let row = rows[0].as_record().unwrap();
    assert_eq!(row[0].as_str().unwrap(), user.id.to_string());
    assert_eq!(row[1].as_str().unwrap(), user.name.as_str());
    assert_eq!(row[2].as_str().unwrap(), "maria@example.com");
    assert_eq!(row[3].as_str().unwrap(), user.password_hash.as_str());
}

#[tokio::test]
async fn duplicate_email_does_not_replace_existing_user() {
    let pool = test_database().await;
    let repository = TursoUserRepository::new(pool);

    let first = user("maria@example.com");
    let mut duplicate = user("  MARIA@EXAMPLE.COM  ");

    duplicate.name = "Outra pessoa".to_string().try_into().unwrap();
    duplicate.password_hash = "outro-hash-de-teste".to_string().try_into().unwrap();

    assert_eq!(
        repository.save(&first).await.unwrap(),
        SaveUserOutcome::Created
    );

    assert_eq!(
        repository.save(&duplicate).await.unwrap(),
        SaveUserOutcome::EmailAlreadyExists
    );

    let saved = repository
        .find_by_email(&first.email)
        .await
        .unwrap()
        .unwrap();

    assert_eq!(saved.id, first.id);
    assert_eq!(saved.name, first.name);
    assert_eq!(saved.password_hash.as_str(), first.password_hash.as_str());
}

#[tokio::test]
async fn duplicate_id_is_a_constraint_error_not_duplicate_email() {
    let pool = test_database().await;
    let repository = TursoUserRepository::new(pool);

    let first = user("maria@example.com");
    let mut duplicate = user("outra@example.com");
    duplicate.id = first.id;

    repository.save(&first).await.unwrap();

    let error = repository.save(&duplicate).await.unwrap_err();

    assert!(matches!(error, UserRepositoryError::ConstraintViolation(_)));

    assert_turso_cause(&error);

    assert!(
        repository
            .find_by_email(&duplicate.email)
            .await
            .unwrap()
            .is_none()
    );
}

#[tokio::test]
async fn save_failure_preserves_original_cause() {
    let pool = test_database().await;

    let mut connection = pool.connection().await.unwrap();
    sql::statement("DROP TABLE users")
        .exec(&mut connection)
        .await
        .unwrap();

    let repository = TursoUserRepository::new(pool);

    let error = repository
        .save(&user("maria@example.com"))
        .await
        .unwrap_err();

    assert!(matches!(error, UserRepositoryError::Persistence(_)));

    assert_turso_cause(&error);
}
