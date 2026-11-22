use std::error::Error as _;

use toasty::Error;

pub fn is_constraint(error: &Error) -> bool {
    std::iter::successors(error.source(), |&source| source.source()).any(|source| {
        matches!(
            source.downcast_ref::<turso::Error>(),
            Some(turso::Error::Constraint(_))
        )
    })
}
