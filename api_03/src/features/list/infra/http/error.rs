use crate::{
    features::list::{
        app::interfaces::list_repository::ListRepositoryError, domain::list_name::ListNameError,
    },
    infra::http::error::ApiError,
};

impl From<ListNameError> for ApiError {
    fn from(error: ListNameError) -> Self {
        Self::BadRequest(error.to_string())
    }
}

impl From<ListRepositoryError> for ApiError {
    fn from(error: ListRepositoryError) -> Self {
        match error {
            ListRepositoryError::Busy(_) => Self::ServiceUnavailable(Box::new(error)),
            error => Self::Internal(Box::new(error)),
        }
    }
}
