use toasty::Db;

use crate::{
    features::user::domain::{
        user::User, user_email::UserEmail, user_id::UserId, user_name::UserName,
        user_password_hash::UserPasswordHash,
    },
    infra::database::turso::open_database,
};

pub(super) async fn test_database() -> Db {
    open_database(":memory:")
        .await
        .expect("o banco deveria abrir")
}

pub(super) fn user(email: &str) -> User {
    User {
        id: UserId::new(),
        name: UserName::try_from("Maria Silva".to_string()).unwrap(),
        email: UserEmail::try_from(email.to_string()).unwrap(),
        password_hash: UserPasswordHash::try_from("hash-opaco-de-teste".to_string()).unwrap(),
    }
}

pub(super) fn assert_turso_cause(error: &impl std::error::Error) {
    let mut causes = std::iter::successors(error.source(), |&cause| cause.source());
    assert!(
        causes.any(|cause| cause.is::<turso::Error>()),
        "a cadeia deveria preservar o erro original do Turso"
    );
}
