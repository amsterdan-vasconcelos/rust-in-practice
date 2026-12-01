use sqlx::SqlitePool;

use crate::{
    features::list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepositoryError},
        domain::list_id::ListId,
    },
    features::user::domain::user_id::UserId,
};

pub async fn delete_list(
    pool: &SqlitePool,
    owner_id: UserId,
    id: ListId,
) -> Result<DeleteListOutcome, ListRepositoryError> {
    let affected = sqlx::query("DELETE FROM lists WHERE id = ?1 AND owner_id = ?2")
        .bind(id.to_string())
        .bind(owner_id.to_string())
        .execute(pool)
        .await?;

    Ok(if affected.rows_affected() > 0 {
        DeleteListOutcome::Deleted
    } else {
        DeleteListOutcome::NotFound
    })
}
