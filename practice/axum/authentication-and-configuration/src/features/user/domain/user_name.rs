use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct UserName(String);

#[derive(Debug, Error)]
pub enum UserNameError {
    #[error("o nome do usuário não pode ser vazio")]
    Empty,

    #[error("o nome não pode exceder {} caracteres", UserName::MAX_LENGTH)]
    TooLong,
}

impl UserName {
    pub const MAX_LENGTH: usize = 100;

    pub fn as_str(&self) -> &str {
        &self.0
    }

    pub fn into_inner(self) -> String {
        self.0
    }
}

impl TryFrom<String> for UserName {
    type Error = UserNameError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        let trimmed = value.trim();

        if trimmed.is_empty() {
            return Err(UserNameError::Empty);
        }

        if trimmed.chars().count() > Self::MAX_LENGTH {
            return Err(UserNameError::TooLong);
        }

        let name = if trimmed.len() == value.len() {
            value
        } else {
            trimmed.to_owned()
        };

        Ok(Self(name))
    }
}

#[cfg(test)]
mod tests {
    use crate::features::user::domain::user_name::*;

    #[test]
    fn trims_name_and_preserves_internal_spaces() {
        let name =
            UserName::try_from("  Maria  Silva  ".to_string()).expect("o nome deveria ser válido");

        assert_eq!(name.as_str(), "Maria  Silva");
    }

    #[test]
    fn rejects_empty_and_whitespace_only_names() {
        for value in ["", " ", "\t\n"] {
            assert!(matches!(
                UserName::try_from(value.to_string()),
                Err(UserNameError::Empty)
            ));
        }
    }

    #[test]
    fn enforces_unicode_length_after_trimming() {
        let text = "á".repeat(UserName::MAX_LENGTH);

        let name = UserName::try_from(format!("  {text}  ")).expect("o limite deveria ser aceito");

        assert_eq!(name.as_str(), text);

        assert!(matches!(
            UserName::try_from(format!("{text}á")),
            Err(UserNameError::TooLong)
        ));
    }
}
