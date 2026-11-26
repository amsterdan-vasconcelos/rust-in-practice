use crate::{
    features::list::app::interfaces::list_repository::ListRepositoryError,
    infra::turso::database::error::is_constraint,
};

impl From<toasty::Error> for ListRepositoryError {
    fn from(error: toasty::Error) -> Self {
        if error.is_serialization_failure() {
            Self::Busy
        } else if is_constraint(&error) {
            Self::ConstraintViolation
        } else {
            Self::Persistence
        }
    }
}
