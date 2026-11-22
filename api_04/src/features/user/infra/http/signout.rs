use axum::{Extension, extract::State, http::StatusCode};

use crate::{
    app_state::AppState,
    features::user::infra::jwt::VerifiedToken,
    infra::http::error::{ApiError, ErrorResponse},
};

#[utoipa::path(
    post,
    path = "/signout",
    operation_id = "signout",
    tag = "users",
    responses(
        (status = 204, description = "Sessão encerrada"),
        (status = 400, description = "Host inválido", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
    )
)]
pub async fn signout(
    State(state): State<AppState>,
    Extension(token): Extension<VerifiedToken>,
) -> Result<StatusCode, ApiError> {
    state.sessions.signout(token).await?;
    Ok(StatusCode::NO_CONTENT)
}
