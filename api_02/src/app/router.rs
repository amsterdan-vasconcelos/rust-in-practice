use axum::Router;

use crate::{
    app_state::AppState,
    features::{
        list::infra::http::routes as list_routes, task::infra::http::routes as task_routes,
    },
    infra::http::error::ApiError,
};

pub fn router(state: AppState) -> Router {
    Router::new()
        .merge(list_routes::router())
        .merge(task_routes::router())
        .route(
            "/health",
            axum::routing::get(|| async { "API funcionando" }),
        )
        .fallback(|| async { ApiError::NotFound("rota não encontrada".to_string()) })
        .method_not_allowed_fallback(|| async { ApiError::MethodNotAllowed })
        .with_state(state)
}
