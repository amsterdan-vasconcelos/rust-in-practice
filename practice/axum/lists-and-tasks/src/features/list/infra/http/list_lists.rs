use crate::{
    app_state::AppState,
    infra::http::{
        error::ApiError,
        pagination::{ApiPagination, PageResponse},
    },
};

use axum::{Json, extract::State};

use crate::features::list::infra::http::list_response::ListResponse;

pub async fn list_lists(
    State(state): State<AppState>,
    ApiPagination(pagination): ApiPagination,
) -> Result<Json<PageResponse<ListResponse>>, ApiError> {
    let page = state.lists.list.execute(pagination).await?;

    Ok(Json(PageResponse::from_page(page)))
}
