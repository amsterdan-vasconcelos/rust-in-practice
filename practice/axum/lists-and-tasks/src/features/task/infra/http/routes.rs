use crate::{
    app_state::AppState,
    features::task::infra::http::{create_task, delete_task, list_tasks, update_task},
};
use axum::{
    Router,
    routing::{get, post, put},
};
pub fn router() -> Router<AppState> {
    Router::new()
        .route("/tasks", post(create_task::create_task))
        .route(
            "/tasks/{id}",
            put(update_task::update_task).delete(delete_task::delete_task),
        )
        .route("/lists/{id}/tasks", get(list_tasks::list_tasks))
}
