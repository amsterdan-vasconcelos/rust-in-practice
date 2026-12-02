use crate::{
    features::task::app::interfaces::task_repository::TaskRepositoryError,
    infra::database::sqlite::error::{QueryFailure, classify},
};

impl From<sqlx::Error> for TaskRepositoryError {
    fn from(error: sqlx::Error) -> Self {
        match classify(&error) {
            QueryFailure::Busy => Self::Busy,
            QueryFailure::Constraint => Self::ConstraintViolation,
            QueryFailure::Persistence => Self::Persistence,
        }
    }
}
