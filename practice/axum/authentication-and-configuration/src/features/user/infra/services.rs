use sqlx::SqlitePool;

use crate::features::user::{
    app::usecases::{sign_in::SignIn, sign_up::SignUp},
    infra::{
        argon2_password_hasher::hasher::Argon2PasswordHasher,
        repositories::sqlite::sqlite_user_repository::SqliteUserRepository,
    },
};

pub struct UserServices {
    pub sign_up: SignUp<SqliteUserRepository, Argon2PasswordHasher>,
    pub sign_in: SignIn<SqliteUserRepository, Argon2PasswordHasher>,
}

impl UserServices {
    pub fn new(pool: SqlitePool) -> Self {
        let repository = SqliteUserRepository::new(pool);

        Self {
            sign_up: SignUp::new(repository.clone(), Argon2PasswordHasher),
            sign_in: SignIn::new(
                repository,
                Argon2PasswordHasher,
                Argon2PasswordHasher::fallback_hash(),
            ),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::{
        features::user::{
            app::{
                interfaces::{
                    password_hasher::{PasswordHasher, PasswordVerification},
                    user_repository::UserRepository,
                },
                usecases::{
                    sign_in::{SignInCommand, SignInError},
                    sign_up::SignUpCommand,
                },
            },
            domain::{user_email::UserEmail, user_name::UserName, user_password::UserPassword},
            infra::{
                argon2_password_hasher::hasher::Argon2PasswordHasher,
                repositories::sqlite::sqlite_user_repository::SqliteUserRepository,
                services::UserServices,
            },
        },
        infra::database::sqlite::open_database,
    };

    #[tokio::test]
    async fn creates_user_and_persists_a_verifiable_hash() {
        let pool = open_database(":memory:").await.unwrap();
        let services = UserServices::new(pool.clone());
        let repository = SqliteUserRepository::new(pool);
        let email = UserEmail::try_from("  Maria@Example.COM  ".to_string()).unwrap();
        let password = UserPassword::try_from("  minha-senha  ".to_string()).unwrap();

        let created = services
            .sign_up
            .execute(SignUpCommand {
                name: UserName::try_from("Maria Silva".to_string()).unwrap(),
                email: email.clone(),
                password: password.clone(),
            })
            .await
            .expect("o cadastro deveria funcionar");

        let saved = repository
            .find_by_email(&email)
            .await
            .expect("a consulta deveria funcionar")
            .expect("o usuário deveria estar no banco");

        assert_eq!(saved.id, created.id);
        assert_eq!(saved.name.as_str(), "Maria Silva");
        assert_eq!(saved.email.as_str(), "maria@example.com");
        assert_eq!(saved.password_hash.as_str(), created.password_hash.as_str());
        assert!(saved.password_hash.as_str().starts_with("$argon2id$"));

        let verification = Argon2PasswordHasher
            .verify(&password, &saved.password_hash)
            .await
            .expect("o hash persistido deveria ser válido");

        assert_eq!(verification, PasswordVerification::Matches);
    }

    #[tokio::test]
    async fn signs_in_with_the_password_saved_by_sign_up() {
        let pool = open_database(":memory:").await.unwrap();
        let services = UserServices::new(pool);
        let password = UserPassword::try_from("  minha-senha  ".to_string()).unwrap();

        let user = services
            .sign_up
            .execute(SignUpCommand {
                name: UserName::try_from("Maria Silva".to_string()).unwrap(),
                email: UserEmail::try_from("maria@example.com".to_string()).unwrap(),
                password: password.clone(),
            })
            .await
            .expect("o cadastro deveria funcionar");

        let email = UserEmail::try_from("  MARIA@EXAMPLE.COM  ".to_string()).unwrap();
        let id = services
            .sign_in
            .execute(SignInCommand {
                email: email.clone(),
                password,
            })
            .await
            .expect("a senha original deveria autenticar");

        assert_eq!(id, user.id);

        let result = services
            .sign_in
            .execute(SignInCommand {
                email,
                password: UserPassword::try_from("minha-senha".to_string()).unwrap(),
            })
            .await;

        assert!(matches!(result, Err(SignInError::InvalidCredentials)));
    }
}
