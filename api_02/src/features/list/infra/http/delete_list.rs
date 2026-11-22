use crate::{
    app_state::AppState,
    features::list::{
        app::interfaces::list_repository::DeleteListOutcome, domain::list_id::ListId,
    },
    infra::http::{error::ApiError, path::ApiPath},
};

use axum::{extract::State, http::StatusCode};

pub async fn delete_list(
    State(state): State<AppState>,
    ApiPath(id): ApiPath<ListId>,
) -> Result<StatusCode, ApiError> {
    let outcome = state.lists.delete.execute(id).await?;

    match outcome {
        DeleteListOutcome::Deleted => Ok(StatusCode::NO_CONTENT),
        DeleteListOutcome::NotFound => Err(ApiError::NotFound("lista não encontrada".to_string())),
    }
}
