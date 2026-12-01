use sqlx::SqlitePool;

use crate::features::user::{
    app::interfaces::user_repository::{SaveUserOutcome, UserRepository, UserRepositoryError},
    domain::{user::User, user_email::UserEmail},
    infra::repositories::sqlite::{find_user_by_email::find_user_by_email, save_user::save_user},
};

#[derive(Clone)]
pub struct SqliteUserRepository {
    pool: SqlitePool,
}

impl SqliteUserRepository {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

impl UserRepository for SqliteUserRepository {
    async fn save(&self, user: &User) -> Result<SaveUserOutcome, UserRepositoryError> {
        save_user(&self.pool, user).await
    }

    async fn find_by_email(&self, email: &UserEmail) -> Result<Option<User>, UserRepositoryError> {
        find_user_by_email(&self.pool, email).await
    }
}
