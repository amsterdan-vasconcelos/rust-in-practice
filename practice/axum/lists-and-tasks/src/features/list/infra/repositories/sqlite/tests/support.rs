use crate::infra::database::sqlite::connection::open_database;
use sqlx::SqlitePool;

pub async fn test_database() -> SqlitePool {
    open_database(":memory:")
        .await
        .expect("o banco em memória deveria abrir")
}
