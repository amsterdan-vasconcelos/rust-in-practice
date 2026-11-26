use std::error::Error as _;

use toasty::Error;

pub enum QueryFailure {
    Busy,
    Constraint,
    Persistence,
}

pub fn classify(error: &Error) -> QueryFailure {
    if error.is_serialization_failure() || error.is_connection_pool() {
        return QueryFailure::Busy;
    }
    for cause in std::iter::successors(error.source(), |&cause| cause.source()) {
        if matches!(
            cause.downcast_ref::<turso::Error>(),
            Some(turso::Error::Constraint(_))
        ) {
            return QueryFailure::Constraint;
        }
    }
    QueryFailure::Persistence
}
