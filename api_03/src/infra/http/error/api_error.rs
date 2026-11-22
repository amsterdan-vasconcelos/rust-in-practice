use axum::http::StatusCode;

pub enum ApiError {
    Overloaded,
    InvalidHost,
    HostNotAllowed,
    RequestTimeout,
    BadRequest(String),
    InvalidJson { status: StatusCode, message: String },
    InvalidPath { status: StatusCode, message: String },
    NotFound(String),
    Conflict(String),
    MethodNotAllowed,
    ServiceUnavailable(Box<dyn std::error::Error + Send + Sync>),
    Internal(Box<dyn std::error::Error + Send + Sync>),
    Unauthorized(String),
}
