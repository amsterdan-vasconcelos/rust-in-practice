use utoipa_axum::{router::OpenApiRouter, routes};

use crate::{
    app_state::AppState,
    features::task::infra::http::{create_task, delete_task, list_tasks, update_task},
};

pub fn router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new()
        .routes(routes!(create_task::create_task))
        .routes(routes!(list_tasks::list_tasks))
        .routes(routes!(update_task::update_task, delete_task::delete_task))
}
