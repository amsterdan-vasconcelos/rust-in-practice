use crate::{
    app_state::AppState,
    features::list::{
        app::interfaces::list_repository::DeleteListOutcome, domain::list_id::ListId,
    },
    features::user::domain::user_id::UserId,
    infra::http::{
        error::{ApiError, ErrorResponse},
        path::ApiPath,
    },
};

use axum::{Extension, extract::State, http::StatusCode};

#[utoipa::path(
    delete,
    path = "/lists/{id}",
    operation_id = "deleteList",
    tag = "lists",
    params(("id" = String, Path, format = "uuid", description = "UUID da lista")),
    responses(
        (status = 204, description = "Lista excluída"),
        (status = 400, description = "Host ou ID inválido", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 404, description = "Lista não encontrada", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse),
    )
)]
pub async fn delete_list(
    State(state): State<AppState>,
    Extension(owner_id): Extension<UserId>,
    ApiPath(id): ApiPath<ListId>,
) -> Result<StatusCode, ApiError> {
    let outcome = state.lists.delete.execute(owner_id, id).await?;

    match outcome {
        DeleteListOutcome::Deleted => Ok(StatusCode::NO_CONTENT),
        DeleteListOutcome::NotFound => Err(ApiError::NotFound("lista não encontrada".to_string())),
    }
}
