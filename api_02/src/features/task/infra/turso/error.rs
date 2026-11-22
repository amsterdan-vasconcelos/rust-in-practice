use crate::{
    features::task::app::interfaces::task_repository::TaskRepositoryError,
    infra::turso::database::error::is_constraint,
};

impl From<toasty::Error> for TaskRepositoryError {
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
