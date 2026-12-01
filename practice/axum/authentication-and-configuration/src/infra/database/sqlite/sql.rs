pub enum QueryFailure {
    Busy,
    Constraint,
    Persistence,
}

pub fn classify(error: &sqlx::Error) -> QueryFailure {
    match error {
        sqlx::Error::PoolTimedOut | sqlx::Error::PoolClosed => QueryFailure::Busy,
        sqlx::Error::Database(source) => {
            // Os oito bits inferiores do código estendido identificam o erro primário.
            let primary_code = source
                .code()
                .and_then(|code| code.parse::<u32>().ok())
                .map(|code| code & 0xff);
            match primary_code {
                Some(5 | 6) => QueryFailure::Busy, // SQLITE_BUSY | SQLITE_LOCKED
                Some(19) => QueryFailure::Constraint, // SQLITE_CONSTRAINT
                _ => QueryFailure::Persistence,
            }
        }
        _ => QueryFailure::Persistence,
    }
}
