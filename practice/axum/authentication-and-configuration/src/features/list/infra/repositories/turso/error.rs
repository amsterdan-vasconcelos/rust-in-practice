use crate::{
    features::list::app::interfaces::list_repository::ListRepositoryError,
    infra::database::turso::sql::{QueryFailure, classify},
};

impl From<toasty::Error> for ListRepositoryError {
    fn from(error: toasty::Error) -> Self {
        match classify(&error) {
            QueryFailure::Busy => Self::Busy(Box::new(error)),
            QueryFailure::Constraint => Self::ConstraintViolation(Box::new(error)),
            QueryFailure::Persistence => Self::Persistence(Box::new(error)),
        }
    }
}
