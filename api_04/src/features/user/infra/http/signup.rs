use axum::{Json, extract::State, http::StatusCode};
use serde::Deserialize;

use crate::{
    app_state::AppState,
    features::user::{
        app::usecases::sign_up::SignUpCommand,
        domain::{user_email::UserEmail, user_name::UserName, user_password::UserPassword},
        infra::http::user_response::UserResponse,
    },
    infra::http::{
        error::{ApiError, ErrorResponse},
        json::{ApiJson, IntoCommand},
    },
};

#[derive(Deserialize, utoipa::ToSchema)]
#[serde(deny_unknown_fields)]
pub struct SignupRequest {
    #[schema(max_length = 100)]
    name: String,
    #[schema(max_length = 254)]
    email: String,
    #[schema(write_only, min_length = 8, max_length = 128)]
    password: String,
}

impl IntoCommand for SignupRequest {
    type Command = SignUpCommand;

    fn into_command(self) -> Result<SignUpCommand, ApiError> {
        Ok(SignUpCommand {
            name: UserName::try_from(self.name)?,
            email: UserEmail::try_from(self.email)?,
            password: UserPassword::try_from(self.password)?,
        })
    }
}

#[utoipa::path(
    post,
    path = "/signup",
    operation_id = "signup",
    tag = "users",
    request_body = SignupRequest,
    responses(
        (status = 201, description = "Usuário criado", body = UserResponse),
        (status = 400, description = "Entrada, host ou JSON inválido", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 408, description = "Prazo de recebimento do corpo excedido", body = ErrorResponse),
        (status = 409, description = "Email já cadastrado", body = ErrorResponse),
        (status = 413, description = "Corpo JSON acima de 64 KiB", body = ErrorResponse),
        (status = 415, description = "Content-Type incompatível", body = ErrorResponse),
        (status = 422, description = "JSON incompatível com o formato esperado", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro interno", body = ErrorResponse),
    )
)]
pub async fn signup(
    State(state): State<AppState>,
    ApiJson(command): ApiJson<SignupRequest>,
) -> Result<(StatusCode, Json<UserResponse>), ApiError> {
    let user = state.users.sign_up.execute(command).await?;

    Ok((StatusCode::CREATED, Json(user.into())))
}
