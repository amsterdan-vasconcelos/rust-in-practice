use crate::infra::http::error::ApiError;

pub async fn not_found() -> ApiError {
    ApiError::NotFound("rota não encontrada".to_string())
}

pub async fn method_not_allowed() -> ApiError {
    ApiError::MethodNotAllowed
}
