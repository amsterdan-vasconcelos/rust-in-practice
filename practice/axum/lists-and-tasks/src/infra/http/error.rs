use axum::{
    Json,
    extract::rejection::JsonRejection,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde::Serialize;

#[derive(Debug)]
pub enum ApiError {
    BadRequest(String),
    NotFound(String),
    MethodNotAllowed,
    InvalidJson { status: StatusCode, message: String },
    ServiceUnavailable,
    Internal,
}

#[derive(Serialize)]
pub struct ErrorResponse {
    code: &'static str,
    message: String,
}

impl From<JsonRejection> for ApiError {
    fn from(error: JsonRejection) -> Self {
        Self::InvalidJson {
            status: error.status(),
            message: error.body_text(),
        }
    }
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let code = match &self {
            Self::BadRequest(_) => "invalid_request",
            Self::InvalidJson { .. } => "invalid_json",
            Self::NotFound(_) => "not_found",
            Self::MethodNotAllowed => "method_not_allowed",
            Self::ServiceUnavailable => "service_unavailable",
            Self::Internal => "internal_error",
        };
        let (status, message) = match self {
            Self::BadRequest(message) => (StatusCode::BAD_REQUEST, message),
            Self::NotFound(message) => (StatusCode::NOT_FOUND, message),
            Self::MethodNotAllowed => (
                StatusCode::METHOD_NOT_ALLOWED,
                "método não permitido".to_string(),
            ),

            Self::InvalidJson { status, message } => (status, message),

            Self::ServiceUnavailable => (
                StatusCode::SERVICE_UNAVAILABLE,
                "serviço temporariamente indisponível".to_string(),
            ),

            Self::Internal => (
                StatusCode::INTERNAL_SERVER_ERROR,
                "erro interno do servidor".to_string(),
            ),
        };

        (status, Json(ErrorResponse { code, message })).into_response()
    }
}
