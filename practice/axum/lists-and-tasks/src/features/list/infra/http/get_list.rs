use crate::{
    app_state::AppState,
    features::list::domain::list_id::ListId,
    infra::http::{error::ApiError, path::ApiPath},
};

use axum::{Json, extract::State};

use crate::features::list::infra::http::list_response::ListResponse;

pub async fn get_list(
    State(state): State<AppState>,
    ApiPath(id): ApiPath<ListId>,
) -> Result<Json<ListResponse>, ApiError> {
    let list = state
        .lists
        .get
        .execute(id)
        .await?
        .ok_or_else(|| ApiError::NotFound("lista não encontrada".to_string()))?;

    Ok(Json(list.into()))
}
