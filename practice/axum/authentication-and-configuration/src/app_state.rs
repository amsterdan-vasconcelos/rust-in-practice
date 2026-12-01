use sqlx::SqlitePool;

use crate::features::{
    list::infra::services::ListServices,
    task::infra::services::TaskServices,
    user::infra::{jwt::JwtIssuer, services::UserServices, sessions::Sessions},
};
use std::sync::Arc;

#[derive(Clone)]
pub struct AppState {
    pub lists: Arc<ListServices>,
    pub tasks: Arc<TaskServices>,
    pub users: Arc<UserServices>,
    pub sessions: Arc<Sessions>,
}

impl AppState {
    pub fn new(pool: SqlitePool, jwt: JwtIssuer) -> Self {
        Self {
            lists: Arc::new(ListServices::new(pool.clone())),
            tasks: Arc::new(TaskServices::new(pool.clone())),
            users: Arc::new(UserServices::new(pool.clone())),
            sessions: Arc::new(Sessions::new(pool, jwt)),
        }
    }
}
