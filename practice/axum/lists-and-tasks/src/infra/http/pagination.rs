use axum::extract::{FromRequestParts, Query};
use axum::http::request::Parts;
use serde::{Deserialize, Serialize};

use crate::{
    infra::http::error::ApiError,
    shared::pagination::{Page, Pagination},
};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PaginationQuery {
    #[serde(default = "default_limit")]
    limit: u32,
    #[serde(default)]
    offset: u32,
}

fn default_limit() -> u32 {
    Pagination::DEFAULT_LIMIT
}

pub struct ApiPagination(pub Pagination);

impl<S: Send + Sync> FromRequestParts<S> for ApiPagination {
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let Query(query) = Query::<PaginationQuery>::from_request_parts(parts, state)
            .await
            .map_err(|error| ApiError::BadRequest(error.body_text()))?;
        let pagination = Pagination::new(query.limit, query.offset)
            .map_err(|error| ApiError::BadRequest(error.to_string()))?;
        Ok(Self(pagination))
    }
}

#[derive(Serialize)]
pub struct PageResponse<T> {
    items: Vec<T>,
    pagination: PaginationResponse,
}

#[derive(Serialize)]
struct PaginationResponse {
    limit: u32,
    offset: u32,
    has_more: bool,
}

impl<T> PageResponse<T> {
    pub fn from_page<U>(page: Page<U>) -> Self
    where
        T: From<U>,
    {
        Self {
            items: page.items.into_iter().map(T::from).collect(),
            pagination: PaginationResponse {
                limit: page.pagination.limit(),
                offset: page.pagination.offset(),
                has_more: page.has_more,
            },
        }
    }
}
