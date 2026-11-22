use toasty::{Db, sql};
use uuid::Uuid;

use crate::{
    features::user::domain::user_id::TEST_USER_ID,
    infra::turso::database::{connect, open_database},
};

pub const TEST_SESSION_ID: Uuid = Uuid::from_u128(0x22222222_2222_4222_8222_222222222222);

pub async fn owned_test_database() -> Db {
    let pool = open_database(":memory:")
        .await
        .expect("o banco em memória deveria abrir");
    let mut connection = connect(&pool).await.unwrap();

    sql::statement(
        "INSERT INTO users (id, name, email, password_hash)
         VALUES (?1, 'Fixture', 'fixture@example.test', 'hash-de-teste')",
    )
    .bind(TEST_USER_ID)
    .exec(&mut connection)
    .await
    .expect("o dono de teste deveria ser criado");
    sql::statement(
        "INSERT INTO refresh_sessions (id, user_id, token_hash, expires_at)
         VALUES (?1, ?2, 'hash-de-sessao-de-teste', unixepoch() + 3600)",
    )
    .bind(TEST_SESSION_ID.to_string())
    .bind(TEST_USER_ID)
    .exec(&mut connection)
    .await
    .expect("a sessão de teste deveria ser criada");
    pool
}
