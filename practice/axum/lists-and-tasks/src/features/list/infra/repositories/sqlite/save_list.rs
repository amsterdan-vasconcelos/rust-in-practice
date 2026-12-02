use sqlx::SqlitePool;

use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError, domain::list::List,
};

pub async fn save_list(database: &SqlitePool, list: &List) -> Result<(), ListRepositoryError> {
    sqlx::query("INSERT INTO lists (id, name) VALUES (?1, ?2)")
        .bind(list.id.to_string())
        .bind(list.name.as_str())
        .execute(database)
        .await?;
    Ok(())
}
