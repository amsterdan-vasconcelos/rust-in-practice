use argon2::password_hash::{Error as PhcError, PasswordHash};

use crate::features::user::infra::argon2_password_hasher::hasher::Argon2PasswordHasher;
use crate::features::user::{
    app::interfaces::password_hasher::{PasswordHasher, PasswordHasherError, PasswordVerification},
    domain::{user_password::UserPassword, user_password_hash::UserPasswordHash},
};

#[tokio::test]
async fn generates_argon2id_hash_and_verifies_original_password() {
    let hasher = Argon2PasswordHasher;
    let password = UserPassword::try_from("  senha á🦀  ".to_string()).unwrap();

    let hash = hasher.hash(&password).await.unwrap();

    assert!(hash.as_str().starts_with("$argon2id$"));
    assert_eq!(
        hasher.verify(&password, &hash).await.unwrap(),
        PasswordVerification::Matches
    );
}

#[tokio::test]
async fn fallback_hash_uses_same_argon2_parameters_and_is_verifiable() {
    let hasher = Argon2PasswordHasher;
    let password = UserPassword::try_from("senha-ficticia-de-verificacao".to_string()).unwrap();
    let stored = hasher.hash(&password).await.unwrap();
    let fallback = Argon2PasswordHasher::fallback_hash();

    let stored_phc = PasswordHash::new(stored.as_str()).unwrap();
    let fallback_phc = PasswordHash::new(fallback.as_str()).unwrap();

    assert_eq!(fallback_phc.algorithm, stored_phc.algorithm);
    assert_eq!(fallback_phc.version, stored_phc.version);
    assert_eq!(fallback_phc.params, stored_phc.params);
    assert_eq!(
        fallback_phc.hash.unwrap().len(),
        stored_phc.hash.unwrap().len()
    );
    assert_eq!(
        hasher.verify(&password, &fallback).await.unwrap(),
        PasswordVerification::Matches,
    );
}

#[tokio::test]
async fn reports_mismatch_for_different_password() {
    let hasher = Argon2PasswordHasher;
    let original = UserPassword::try_from("  minha-senha  ".to_string()).unwrap();
    let wrong = UserPassword::try_from("minha-senha".to_string()).unwrap();
    let hash = hasher.hash(&original).await.unwrap();

    assert_eq!(
        hasher.verify(&wrong, &hash).await.unwrap(),
        PasswordVerification::DoesNotMatch
    );
}

#[tokio::test]
async fn generates_a_fresh_salt_each_time() {
    let hasher = Argon2PasswordHasher;
    let password = UserPassword::try_from("minha-senha".to_string()).unwrap();

    let first = hasher.hash(&password).await.unwrap();
    let second = hasher.hash(&password).await.unwrap();
    let first = PasswordHash::new(first.as_str()).unwrap();
    let second = PasswordHash::new(second.as_str()).unwrap();

    assert_ne!(first.salt.unwrap(), second.salt.unwrap());
}

#[tokio::test]
async fn reports_invalid_stored_hash_as_verification_error() {
    let hasher = Argon2PasswordHasher;
    let password = UserPassword::try_from("minha-senha".to_string()).unwrap();

    for value in ["texto-inválido", "$argon2id$v=19$m=19456,t=2,p=1"] {
        let hash = UserPasswordHash::try_from(value.to_string()).unwrap();
        let error = hasher.verify(&password, &hash).await.unwrap_err();

        assert!(matches!(error, PasswordHasherError::Verify(_)));
        assert!(std::error::Error::source(&error).unwrap().is::<PhcError>());
    }
}
