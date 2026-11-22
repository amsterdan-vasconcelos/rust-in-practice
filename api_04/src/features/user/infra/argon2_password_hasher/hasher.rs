use argon2::{
    Argon2,
    password_hash::{
        Error as PhcError, PasswordHash, PasswordHasher as _, PasswordVerifier as _, SaltString,
        rand_core::{OsRng, RngCore},
    },
};

use crate::features::user::{
    app::interfaces::password_hasher::{PasswordHasher, PasswordHasherError, PasswordVerification},
    domain::{user_password::UserPassword, user_password_hash::UserPasswordHash},
};

pub struct Argon2PasswordHasher;

impl Argon2PasswordHasher {
    pub fn fallback_hash() -> UserPasswordHash {
        // Hash de uma senha fictícia, gerado com os mesmos parâmetros usados no cadastro.
        let encoded = "$argon2id$v=19$m=19456,t=2,p=1$cbivqbcaJ3ZESyCCt1ouLQ$ugVquW805+9REQvSLn9JQp7YViTgyAHA6JpRl9Yn8eE";
        UserPasswordHash::try_from(encoded.to_string())
            .expect("o hash fictício deveria ser não vazio")
    }
}

impl PasswordHasher for Argon2PasswordHasher {
    async fn hash(&self, password: &UserPassword) -> Result<UserPasswordHash, PasswordHasherError> {
        let password = password.clone();

        tokio::task::spawn_blocking(move || {
            let mut salt_bytes = [0_u8; 16];

            OsRng
                .try_fill_bytes(&mut salt_bytes)
                .map_err(|error| PasswordHasherError::Hash(Box::new(error)))?;

            let salt = SaltString::encode_b64(&salt_bytes)
                .map_err(|error| PasswordHasherError::Hash(Box::new(error)))?;

            let hash = Argon2::default()
                .hash_password(password.as_str().as_bytes(), &salt)
                .map_err(|error| PasswordHasherError::Hash(Box::new(error)))?;

            UserPasswordHash::try_from(hash.to_string())
                .map_err(|error| PasswordHasherError::Hash(Box::new(error)))
        })
        .await
        .map_err(|error| PasswordHasherError::Hash(Box::new(error)))?
    }

    async fn verify(
        &self,
        password: &UserPassword,
        stored_hash: &UserPasswordHash,
    ) -> Result<PasswordVerification, PasswordHasherError> {
        let password = password.clone();
        let stored_hash = stored_hash.clone();

        tokio::task::spawn_blocking(move || {
            let hash = PasswordHash::new(stored_hash.as_str())
                .map_err(|error| PasswordHasherError::Verify(Box::new(error)))?;

            if hash.salt.is_none() || hash.hash.is_none() {
                return Err(PasswordHasherError::Verify(Box::new(
                    PhcError::PhcStringField,
                )));
            }

            match Argon2::default().verify_password(password.as_str().as_bytes(), &hash) {
                Ok(()) => Ok(PasswordVerification::Matches),
                Err(PhcError::Password) => Ok(PasswordVerification::DoesNotMatch),
                Err(error) => Err(PasswordHasherError::Verify(Box::new(error))),
            }
        })
        .await
        .map_err(|error| PasswordHasherError::Verify(Box::new(error)))?
    }
}
