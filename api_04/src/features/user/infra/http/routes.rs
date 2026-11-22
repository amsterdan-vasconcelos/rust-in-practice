use utoipa_axum::{router::OpenApiRouter, routes};

use super::{refresh, signin, signout, signup};
use crate::app_state::AppState;

pub fn router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new()
        .routes(routes!(signup::signup))
        .routes(routes!(signin::signin))
        .routes(routes!(refresh::refresh))
}

pub fn protected_router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new().routes(routes!(signout::signout))
}
