use thiserror::Error;

/// Representa um hash produzido pelo adaptador ou lido da persistência.
/// O domínio não escolhe algoritmo nem valida seu formato criptográfico.
#[derive(Clone, PartialEq, Eq)]
pub struct UserPasswordHash(String);

#[derive(Debug, Error)]
pub enum UserPasswordHashError {
    #[error("o hash da senha não pode ser vazio")]
    Empty,
}

impl UserPasswordHash {
    pub fn as_str(&self) -> &str {
        &self.0
    }
}

impl TryFrom<String> for UserPasswordHash {
    type Error = UserPasswordHashError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        if value.trim().is_empty() {
            return Err(UserPasswordHashError::Empty);
        }

        Ok(Self(value))
    }
}

#[cfg(test)]
mod tests {
    use crate::features::user::domain::user_password_hash::*;

    #[test]
    fn preserves_encoded_value_without_generating_a_hash() {
        let encoded = "hash-opaco-de-teste";
        let hash = UserPasswordHash::try_from(encoded.to_string())
            .expect("o valor não vazio deveria ser aceito");

        assert_eq!(hash.as_str(), encoded);
    }

    #[test]
    fn rejects_empty_and_whitespace_only_values() {
        for value in ["", " ", "\t\n"] {
            assert!(matches!(
                UserPasswordHash::try_from(value.to_string()),
                Err(UserPasswordHashError::Empty)
            ));
        }
    }
}
