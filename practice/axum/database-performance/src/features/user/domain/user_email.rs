use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct UserEmail(String);

#[derive(Debug, Error)]
pub enum UserEmailError {
    #[error("o email não pode ser vazio")]
    Empty,

    #[error("o email não pode exceder {} caracteres", UserEmail::MAX_LENGTH)]
    TooLong,

    #[error(
        "o email deve conter uma parte antes e outra depois de @, sem espaços e apenas com caracteres ASCII"
    )]
    InvalidFormat,
}

impl UserEmail {
    pub const MAX_LENGTH: usize = 254;

    pub fn as_str(&self) -> &str {
        &self.0
    }

    pub fn into_inner(self) -> String {
        self.0
    }
}

impl TryFrom<String> for UserEmail {
    type Error = UserEmailError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        let value = value.trim();

        if value.is_empty() {
            return Err(UserEmailError::Empty);
        }

        if value.chars().count() > Self::MAX_LENGTH {
            return Err(UserEmailError::TooLong);
        }

        if !value.is_ascii() || value.chars().any(char::is_whitespace) {
            return Err(UserEmailError::InvalidFormat);
        }

        let (local, domain) = value.split_once('@').ok_or(UserEmailError::InvalidFormat)?;

        if local.is_empty() || domain.is_empty() || domain.contains('@') {
            return Err(UserEmailError::InvalidFormat);
        }

        Ok(Self(value.to_ascii_lowercase()))
    }
}

#[cfg(test)]
mod tests {
    use crate::features::user::domain::user_email::*;

    #[test]
    fn trims_and_normalizes_email_to_lowercase() {
        let email = UserEmail::try_from("  Maria@Example.COM  ".to_string())
            .expect("o email deveria ser válido");

        assert_eq!(email.as_str(), "maria@example.com");
        assert_eq!(email.into_inner(), "maria@example.com");
    }

    #[test]
    fn rejects_empty_and_whitespace_only_emails() {
        for value in ["", " ", "\t\n"] {
            assert!(matches!(
                UserEmail::try_from(value.to_string()),
                Err(UserEmailError::Empty)
            ));
        }
    }

    #[test]
    fn rejects_invalid_email_format() {
        for value in [
            "maria",
            "@example.com",
            "maria@",
            "maria@@example.com",
            "ma ria@example.com",
            "maria@exam ple.com",
            "maría@example.com",
        ] {
            assert!(
                matches!(
                    UserEmail::try_from(value.to_string()),
                    Err(UserEmailError::InvalidFormat)
                ),
                "email aceito indevidamente: {value}"
            );
        }
    }

    #[test]
    fn enforces_length_after_trimming() {
        let text = format!("{}@example.com", "a".repeat(UserEmail::MAX_LENGTH - 12));

        let email =
            UserEmail::try_from(format!("  {text}  ")).expect("o limite deveria ser aceito");

        assert_eq!(email.as_str().len(), UserEmail::MAX_LENGTH);

        assert!(matches!(
            UserEmail::try_from(format!("a{text}")),
            Err(UserEmailError::TooLong)
        ));
    }
}
