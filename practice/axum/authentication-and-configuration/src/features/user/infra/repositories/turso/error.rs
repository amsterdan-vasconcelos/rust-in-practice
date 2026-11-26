use crate::{
    features::user::app::interfaces::user_repository::UserRepositoryError,
    infra::database::turso::sql::{QueryFailure, classify},
};

impl From<toasty::Error> for UserRepositoryError {
    fn from(error: toasty::Error) -> Self {
        match classify(&error) {
            QueryFailure::Busy => Self::Busy(Box::new(error)),
            QueryFailure::Constraint => Self::ConstraintViolation(Box::new(error)),
            QueryFailure::Persistence => Self::Persistence(Box::new(error)),
        }
    }
}
