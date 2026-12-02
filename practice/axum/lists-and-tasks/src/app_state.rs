use crate::features::{list::infra::services::ListServices, task::infra::services::TaskServices};
use sqlx::SqlitePool;
use std::sync::Arc;

#[derive(Clone)]
pub struct AppState {
    pub lists: Arc<ListServices>,
    pub tasks: Arc<TaskServices>,
}

impl AppState {
    pub fn new(database: SqlitePool) -> Self {
        Self {
            lists: Arc::new(ListServices::new(database.clone())),
            tasks: Arc::new(TaskServices::new(database)),
        }
    }
}
