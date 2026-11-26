use crate::{
    features::task::app::interfaces::task_repository::TaskRepositoryError,
    infra::database::turso::sql::{QueryFailure, classify},
};

impl From<toasty::Error> for TaskRepositoryError {
    fn from(error: toasty::Error) -> Self {
        match classify(&error) {
            QueryFailure::Busy => Self::Busy(Box::new(error)),
            QueryFailure::Constraint => Self::ConstraintViolation(Box::new(error)),
            QueryFailure::Persistence => Self::Persistence(Box::new(error)),
        }
    }
}
