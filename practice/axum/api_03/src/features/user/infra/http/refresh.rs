use axum::{extract::State, response::IntoResponse};
use serde::Deserialize;

use crate::{
    app_state::AppState,
    features::user::infra::http::token_response::TokenResponse,
    infra::http::{
        error::{ApiError, ErrorResponse},
        json::{ApiJson, IntoCommand},
    },
};

#[derive(Deserialize, utoipa::ToSchema)]
#[serde(deny_unknown_fields)]
pub struct RefreshRequest {
    #[schema(write_only, min_length = 64, max_length = 64)]
    refresh_token: String,
}

impl IntoCommand for RefreshRequest {
    type Command = String;

    fn into_command(self) -> Result<Self::Command, ApiError> {
        Ok(self.refresh_token)
    }
}

#[utoipa::path(
    post,
    path = "/refresh",
    operation_id = "refresh",
    tag = "users",
    request_body = RefreshRequest,
    responses(
        (status = 200, description = "Novos tokens de acesso e renovação", body = TokenResponse),
        (status = 400, description = "Host inválido ou JSON malformado", body = ErrorResponse),
        (status = 401, description = "Refresh token inválido, expirado ou já utilizado", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 408, description = "Prazo de recebimento do corpo excedido", body = ErrorResponse),
        (status = 413, description = "Corpo JSON acima de 64 KiB", body = ErrorResponse),
        (status = 415, description = "Content-Type incompatível", body = ErrorResponse),
        (status = 422, description = "JSON incompatível com o formato esperado", body = ErrorResponse),
        (status = 500, description = "Erro interno", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
    )
)]
pub async fn refresh(
    State(state): State<AppState>,
    ApiJson(refresh_token): ApiJson<RefreshRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let tokens = state
        .sessions
        .refresh(&refresh_token)
        .await?
        .ok_or_else(|| ApiError::Unauthorized("refresh token inválido ou expirado".to_string()))?;

    Ok(TokenResponse::from_tokens(tokens))
}
