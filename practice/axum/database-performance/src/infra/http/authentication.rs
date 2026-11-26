use std::sync::Arc;

use axum::{
    Extension,
    extract::Request,
    http::{
        HeaderMap,
        header::{AUTHORIZATION, WWW_AUTHENTICATE},
    },
    middleware::Next,
    response::{IntoResponse, Response},
};

use crate::{features::user::infra::sessions::Sessions, infra::http::error::ApiError};

pub async fn require_user(
    Extension(sessions): Extension<Arc<Sessions>>,
    mut request: Request,
    next: Next,
) -> Response {
    let Some(bearer) = bearer_token(request.headers()) else {
        return unauthorized();
    };

    let token = match sessions.authenticate(bearer).await {
        Ok(Some(token)) => token,
        Ok(None) => return unauthorized(),
        Err(error) => return ApiError::from(error).into_response(),
    };

    request.extensions_mut().insert(token.user_id);
    request.extensions_mut().insert(token);
    next.run(request).await
}

fn unauthorized() -> Response {
    (
        [(WWW_AUTHENTICATE, "Bearer")],
        ApiError::Unauthorized("token de acesso ausente ou inválido".to_string()),
    )
        .into_response()
}

fn bearer_token(headers: &HeaderMap) -> Option<&str> {
    let mut authorization = headers.get_all(AUTHORIZATION).iter();
    let value = authorization.next()?.to_str().ok()?;

    if authorization.next().is_some() {
        return None;
    }

    let mut parts = value.split_ascii_whitespace();
    let scheme = parts.next()?;
    let token = parts.next()?;

    if !scheme.eq_ignore_ascii_case("Bearer") || parts.next().is_some() {
        return None;
    }

    Some(token)
}
