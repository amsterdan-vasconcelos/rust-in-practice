use axum::{Extension, extract::State, http::StatusCode};

use crate::{
    app_state::AppState,
    features::task::{
        app::interfaces::task_repository::DeleteTaskOutcome, domain::task_id::TaskId,
    },
    features::user::domain::user_id::UserId,
    infra::http::{
        error::{ApiError, ErrorResponse},
        path::ApiPath,
    },
};

#[utoipa::path(
    delete,
    path = "/tasks/{id}",
    operation_id = "deleteTask",
    tag = "tasks",
    params(("id" = String, Path, format = "uuid", description = "UUID da tarefa")),
    responses(
        (status = 204, description = "Tarefa excluída"),
        (status = 400, description = "Host ou ID inválido", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 404, description = "Tarefa não encontrada", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse)
    )
)]
pub async fn delete_task(
    State(state): State<AppState>,
    Extension(owner_id): Extension<UserId>,
    ApiPath(id): ApiPath<TaskId>,
) -> Result<StatusCode, ApiError> {
    let outcome = state.tasks.delete.execute(owner_id, id).await?;

    match outcome {
        DeleteTaskOutcome::Deleted => Ok(StatusCode::NO_CONTENT),
        DeleteTaskOutcome::NotFound => Err(ApiError::NotFound("tarefa não encontrada".to_string())),
    }
}
