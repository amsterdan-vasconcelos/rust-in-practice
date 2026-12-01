use sqlx::SqlitePool;

use crate::features::{
    list::{app::interfaces::list_repository::ListRepositoryError, domain::list::List},
    user::domain::user_id::UserId,
};

pub async fn save_list(
    pool: &SqlitePool,
    owner_id: UserId,
    list: &List,
) -> Result<(), ListRepositoryError> {
    sqlx::query("INSERT INTO lists (id, name, owner_id) VALUES (?1, ?2, ?3)")
        .bind(list.id.to_string())
        .bind(list.name.as_str())
        .bind(owner_id.to_string())
        .execute(pool)
        .await?;

    Ok(())
}
