use std::sync::Arc;

use axum::{
    extract::{Request, State},
    middleware::Next,
    response::Response,
};
use tokio::sync::Semaphore;

use crate::{config::http::MAX_REQUESTS, infra::http::error::ApiError};

#[derive(Clone)]
pub struct RequestLimit(Arc<Semaphore>);

impl Default for RequestLimit {
    fn default() -> Self {
        Self(Arc::new(Semaphore::new(MAX_REQUESTS)))
    }
}

pub async fn limit(
    State(limit): State<RequestLimit>,
    request: Request,
    next: Next,
) -> Result<Response, ApiError> {
    let _permit = limit
        .0
        .try_acquire_owned()
        .map_err(|_| ApiError::Overloaded)?;
    Ok(next.run(request).await)
}
