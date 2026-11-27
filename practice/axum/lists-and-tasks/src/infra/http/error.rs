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

#[cfg(test)]
mod tests {
    use crate::infra::http::error::ApiError;
    use axum::{body::to_bytes, http::StatusCode, response::IntoResponse};
    use serde_json::json;

    #[tokio::test]
    async fn errors_use_expected_status_code_message_and_json_content_type() {
        for (error, expected_status, expected_code, expected_message) in [
            (
                ApiError::BadRequest("entrada inválida".to_string()),
                StatusCode::BAD_REQUEST,
                "invalid_request",
                "entrada inválida",
            ),
            (
                ApiError::NotFound("item não encontrado".to_string()),
                StatusCode::NOT_FOUND,
                "not_found",
                "item não encontrado",
            ),
            (
                ApiError::MethodNotAllowed,
                StatusCode::METHOD_NOT_ALLOWED,
                "method_not_allowed",
                "método não permitido",
            ),
            (
                ApiError::InvalidJson {
                    status: StatusCode::UNSUPPORTED_MEDIA_TYPE,
                    message: "JSON esperado".to_string(),
                },
                StatusCode::UNSUPPORTED_MEDIA_TYPE,
                "invalid_json",
                "JSON esperado",
            ),
            (
                ApiError::ServiceUnavailable,
                StatusCode::SERVICE_UNAVAILABLE,
                "service_unavailable",
                "serviço temporariamente indisponível",
            ),
            (
                ApiError::Internal,
                StatusCode::INTERNAL_SERVER_ERROR,
                "internal_error",
                "erro interno do servidor",
            ),
        ] {
            let response = error.into_response();
            assert_eq!(response.status(), expected_status, "{expected_code}");
            assert_eq!(response.headers()["content-type"], "application/json");
            let bytes = to_bytes(response.into_body(), 4096).await.unwrap();
            let body: serde_json::Value = serde_json::from_slice(&bytes).unwrap();
            assert_eq!(
                body,
                json!({"code": expected_code, "message": expected_message})
            );
        }
    }
}
