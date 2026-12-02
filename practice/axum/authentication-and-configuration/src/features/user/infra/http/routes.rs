use utoipa_axum::{router::OpenApiRouter, routes};

use crate::{
    app_state::AppState,
    features::user::infra::http::{refresh, signin, signout, signup},
};

pub fn router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new()
        .routes(routes!(signup::signup))
        .routes(routes!(signin::signin))
        .routes(routes!(refresh::refresh))
}

pub fn protected_router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new().routes(routes!(signout::signout))
}
