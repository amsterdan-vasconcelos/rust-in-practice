use axum::{Json, extract::State};

use crate::features::task::infra::http::task_response::TaskResponse;
use crate::{
    app_state::AppState,
    features::list::domain::list_id::ListId,
    infra::http::{
        error::ApiError,
        pagination::{ApiPagination, PageResponse},
        path::ApiPath,
    },
};

pub async fn list_tasks(
    State(state): State<AppState>,
    ApiPath(list_id): ApiPath<ListId>,
    ApiPagination(pagination): ApiPagination,
) -> Result<Json<PageResponse<TaskResponse>>, ApiError> {
    let page = state.tasks.list.execute(list_id, pagination).await?;

    Ok(Json(PageResponse::from_page(page)))
}
