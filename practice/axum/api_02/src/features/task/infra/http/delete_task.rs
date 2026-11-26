use axum::{extract::State, http::StatusCode};

use crate::{
    app_state::AppState,
    features::task::{
        app::interfaces::task_repository::DeleteTaskOutcome, domain::task_id::TaskId,
    },
    infra::http::{error::ApiError, path::ApiPath},
};

pub async fn delete_task(
    State(state): State<AppState>,
    ApiPath(id): ApiPath<TaskId>,
) -> Result<StatusCode, ApiError> {
    let outcome = state.tasks.delete.execute(id).await?;

    match outcome {
        DeleteTaskOutcome::Deleted => Ok(StatusCode::NO_CONTENT),
        DeleteTaskOutcome::NotFound => Err(ApiError::NotFound("tarefa não encontrada".to_string())),
    }
}
