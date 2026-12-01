use crate::{
    features::task::app::interfaces::task_repository::TaskRepositoryError,
    infra::database::sqlite::sql::{QueryFailure, classify},
};

impl From<sqlx::Error> for TaskRepositoryError {
    fn from(error: sqlx::Error) -> Self {
        match classify(&error) {
            QueryFailure::Busy => Self::Busy(Box::new(error)),
            QueryFailure::Constraint => Self::ConstraintViolation(Box::new(error)),
            QueryFailure::Persistence => Self::Persistence(Box::new(error)),
        }
    }
}
