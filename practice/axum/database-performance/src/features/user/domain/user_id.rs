use std::{fmt, str::FromStr};

use uuid::Uuid;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct UserId(Uuid);

#[cfg(test)]
pub const TEST_USER_ID: &str = "b868e006-a5d7-491b-b9cd-db47661d6e62";

#[cfg(test)]
pub fn test_user_id() -> UserId {
    TEST_USER_ID.parse().unwrap()
}

impl UserId {
    pub fn new() -> Self {
        Self(Uuid::new_v4())
    }
}

impl FromStr for UserId {
    type Err = uuid::Error;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        Uuid::parse_str(value).map(Self)
    }
}

impl fmt::Display for UserId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        self.0.fmt(formatter)
    }
}

#[cfg(test)]
mod tests {
    use crate::features::user::domain::user_id::*;

    #[test]
    fn parses_and_formats_a_uuid_without_changing_its_identity() {
        let value = "550e8400-e29b-41d4-a716-446655440000";
        let id: UserId = value.parse().expect("o UUID de teste deveria ser válido");

        assert_eq!(id.to_string(), value);

        assert_eq!(
            id.to_string()
                .parse::<UserId>()
                .expect("o ID formatado deveria poder ser interpretado novamente"),
            id
        );
    }

    #[test]
    fn rejects_invalid_uuid() {
        assert!("invalid-id".parse::<UserId>().is_err());
    }
}
