use toasty::Db;

use crate::features::user::{
    app::interfaces::user_repository::{SaveUserOutcome, UserRepository, UserRepositoryError},
    domain::{user::User, user_email::UserEmail},
    infra::repositories::turso::{find_user_by_email::find_user_by_email, save_user::save_user},
};

#[derive(Clone)]
pub struct TursoUserRepository {
    pool: Db,
}

impl TursoUserRepository {
    pub fn new(pool: Db) -> Self {
        Self { pool }
    }
}

impl UserRepository for TursoUserRepository {
    async fn save(&self, user: &User) -> Result<SaveUserOutcome, UserRepositoryError> {
        save_user(&self.pool, user).await
    }

    async fn find_by_email(&self, email: &UserEmail) -> Result<Option<User>, UserRepositoryError> {
        find_user_by_email(&self.pool, email).await
    }
}
