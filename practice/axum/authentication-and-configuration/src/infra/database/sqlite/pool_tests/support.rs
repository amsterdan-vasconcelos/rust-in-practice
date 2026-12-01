use std::time::Duration;

use sqlx::SqlitePool;

use crate::infra::database::sqlite::connection::open_pool;

pub async fn memory_pool() -> SqlitePool {
    open_pool(":memory:", 1, Duration::from_millis(50))
        .await
        .expect("o pool deveria abrir")
}

pub async fn count_entries(pool: &SqlitePool) -> i64 {
    sqlx::query_scalar("SELECT COUNT(*) FROM entries")
        .fetch_one(pool)
        .await
        .expect("a contagem deveria funcionar")
}
