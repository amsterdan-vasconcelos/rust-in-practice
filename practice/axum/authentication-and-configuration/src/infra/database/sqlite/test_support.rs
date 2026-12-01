use sqlx::SqlitePool;
use uuid::Uuid;

use crate::{
    features::user::domain::user_id::TEST_USER_ID, infra::database::sqlite::open_database,
};

pub const TEST_SESSION_ID: Uuid = Uuid::from_u128(0x22222222_2222_4222_8222_222222222222);

pub async fn owned_test_database() -> SqlitePool {
    owned_test_database_at(":memory:").await
}

pub async fn owned_test_database_at(path: &str) -> SqlitePool {
    let pool = open_database(path)
        .await
        .expect("o banco de teste deveria abrir");

    sqlx::query(
        "INSERT INTO users (id, name, email, password_hash)
         VALUES (?1, 'Fixture', 'fixture@example.test', 'hash-de-teste')",
    )
    .bind(TEST_USER_ID)
    .execute(&pool)
    .await
    .expect("o dono de teste deveria ser criado");
    sqlx::query(
        "INSERT INTO refresh_sessions (id, user_id, token_hash, expires_at)
         VALUES (?1, ?2, 'hash-de-sessao-de-teste', unixepoch() + 3600)",
    )
    .bind(TEST_SESSION_ID.to_string())
    .bind(TEST_USER_ID)
    .execute(&pool)
    .await
    .expect("a sessão de teste deveria ser criada");
    pool
}
