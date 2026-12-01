use sqlx::SqlitePool;

use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepositoryError, UpdateListOutcome},
        domain::{list_id::ListId, list_name::ListName},
    },
    features::user::domain::user_id::UserId,
};

pub async fn update_list(
    pool: &SqlitePool,
    owner_id: UserId,
    id: ListId,
    name: &ListName,
) -> Result<UpdateListOutcome, ListRepositoryError> {
    let affected = sqlx::query("UPDATE lists SET name = ?1 WHERE id = ?2 AND owner_id = ?3")
        .bind(name.as_str())
        .bind(id.to_string())
        .bind(owner_id.to_string())
        .execute(pool)
        .await?;

    Ok(if affected.rows_affected() > 0 {
        UpdateListOutcome::Updated
    } else {
        UpdateListOutcome::NotFound
    })
}
