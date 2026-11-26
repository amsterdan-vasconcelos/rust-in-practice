use axum::{Json, http::header::CACHE_CONTROL, response::IntoResponse};
use serde::Serialize;

use crate::features::user::infra::sessions::SessionTokens;

#[derive(Serialize, utoipa::ToSchema)]
pub struct TokenResponse {
    access_token: String,
    refresh_token: String,
    token_type: &'static str,
    expires_in: u64,
    refresh_expires_in: u64,
}

impl TokenResponse {
    pub fn from_tokens(tokens: SessionTokens) -> impl IntoResponse {
        (
            [(CACHE_CONTROL, "no-store")],
            Json(Self {
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token,
                token_type: "Bearer",
                expires_in: tokens.expires_in,
                refresh_expires_in: tokens.refresh_expires_in,
            }),
        )
    }
}
