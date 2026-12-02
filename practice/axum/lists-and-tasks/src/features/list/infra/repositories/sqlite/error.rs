use crate::{
    features::list::app::interfaces::list_repository::ListRepositoryError,
    infra::database::sqlite::error::{QueryFailure, classify},
};

impl From<sqlx::Error> for ListRepositoryError {
    fn from(error: sqlx::Error) -> Self {
        match classify(&error) {
            QueryFailure::Busy => Self::Busy,
            QueryFailure::Constraint => Self::ConstraintViolation,
            QueryFailure::Persistence => Self::Persistence,
        }
    }
}
