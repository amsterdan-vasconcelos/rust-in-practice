use std::sync::Arc;

use axum::Router;

use crate::features::task::infra::{http::routes, services::TaskServices};

pub fn router(services: Arc<TaskServices>) -> Router {
    Router::new().merge(routes::router()).with_state(services)
}
