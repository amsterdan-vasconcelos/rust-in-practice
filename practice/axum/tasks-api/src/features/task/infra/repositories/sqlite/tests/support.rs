use sqlx::SqlitePool;

use crate::infra::database::sqlite::connection::open_database;

pub async fn test_database() -> SqlitePool {
    open_database(":memory:")
        .await
        .expect("o banco de teste deveria abrir")
}
