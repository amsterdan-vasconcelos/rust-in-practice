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
