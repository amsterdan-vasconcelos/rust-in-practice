use thiserror::Error;

// A senha original não implementa Debug nem Display para evitar exposição acidental.
#[derive(Clone)]
pub struct UserPassword(String);

#[derive(Debug, Error)]
pub enum UserPasswordError {
    #[error("a senha deve ter pelo menos {} caracteres", UserPassword::MIN_LENGTH)]
    TooShort,

    #[error("a senha não pode exceder {} caracteres", UserPassword::MAX_LENGTH)]
    TooLong,
}

impl UserPassword {
    pub const MIN_LENGTH: usize = 8;
    pub const MAX_LENGTH: usize = 128;

    pub fn as_str(&self) -> &str {
        &self.0
    }
}

impl TryFrom<String> for UserPassword {
    type Error = UserPasswordError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        let length = value.chars().count();

        if length < Self::MIN_LENGTH {
            return Err(UserPasswordError::TooShort);
        }

        if length > Self::MAX_LENGTH {
            return Err(UserPasswordError::TooLong);
        }

        Ok(Self(value))
    }
}

#[cfg(test)]
mod tests {
    use crate::features::user::domain::user_password::*;

    #[test]
    fn accepts_boundaries_counting_unicode_characters() {
        for length in [UserPassword::MIN_LENGTH, UserPassword::MAX_LENGTH] {
            assert!(UserPassword::try_from("á".repeat(length)).is_ok());
        }
    }

    #[test]
    fn rejects_passwords_below_minimum() {
        for value in [String::new(), "á".repeat(UserPassword::MIN_LENGTH - 1)] {
            assert!(matches!(
                UserPassword::try_from(value),
                Err(UserPasswordError::TooShort)
            ));
        }
    }

    #[test]
    fn rejects_passwords_above_maximum() {
        assert!(matches!(
            UserPassword::try_from("á".repeat(UserPassword::MAX_LENGTH + 1)),
            Err(UserPasswordError::TooLong)
        ));
    }

    #[test]
    fn preserves_spaces_and_unicode_without_normalizing() {
        let value = "  Senha á🦀\n  ";
        let password =
            UserPassword::try_from(value.to_string()).expect("a senha deveria ser válida");

        assert_eq!(password.as_str(), value);
    }
}
