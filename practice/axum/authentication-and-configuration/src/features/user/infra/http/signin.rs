use axum::{extract::State, response::IntoResponse};
use serde::Deserialize;

use crate::{
    app_state::AppState,
    features::user::{
        app::usecases::sign_in::SignInCommand,
        domain::{user_email::UserEmail, user_password::UserPassword},
        infra::http::token_response::TokenResponse,
    },
    infra::http::{
        error::{ApiError, ErrorResponse},
        json::{ApiJson, IntoCommand},
    },
};

#[derive(Deserialize, utoipa::ToSchema)]
#[serde(deny_unknown_fields)]
pub struct SigninRequest {
    #[schema(max_length = 254)]
    email: String,
    #[schema(write_only, min_length = 8, max_length = 128)]
    password: String,
}

impl IntoCommand for SigninRequest {
    type Command = SignInCommand;

    fn into_command(self) -> Result<SignInCommand, ApiError> {
        Ok(SignInCommand {
            email: UserEmail::try_from(self.email)?,
            password: UserPassword::try_from(self.password)?,
        })
    }
}

#[utoipa::path(
    post,
    path = "/signin",
    operation_id = "signin",
    tag = "users",
    request_body = SigninRequest,
    responses(
        (status = 200, description = "Tokens de acesso e renovação emitidos", body = TokenResponse),
        (status = 400, description = "Entrada, host ou JSON inválido", body = ErrorResponse),
        (status = 401, description = "Email ou senha inválidos", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 408, description = "Prazo de recebimento do corpo excedido", body = ErrorResponse),
        (status = 413, description = "Corpo JSON acima de 64 KiB", body = ErrorResponse),
        (status = 415, description = "Content-Type incompatível", body = ErrorResponse),
        (status = 422, description = "JSON incompatível com o formato esperado", body = ErrorResponse),
        (status = 500, description = "Erro interno", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
    )
)]
pub async fn signin(
    State(state): State<AppState>,
    ApiJson(command): ApiJson<SigninRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let user_id = state.users.sign_in.execute(command).await?;

    let tokens = state.sessions.start(user_id).await?;

    Ok(TokenResponse::from_tokens(tokens))
}
