use sqlx::SqlitePool;

use crate::features::list::{
    app::interfaces::list_repository::{DeleteListOutcome, ListRepositoryError},
    domain::list_id::ListId,
};

pub async fn delete_list(
    database: &SqlitePool,
    id: ListId,
) -> Result<DeleteListOutcome, ListRepositoryError> {
    let result = sqlx::query("DELETE FROM lists WHERE id = ?1")
        .bind(id.to_string())
        .execute(database)
        .await?;

    Ok(if result.rows_affected() > 0 {
        DeleteListOutcome::Deleted
    } else {
        DeleteListOutcome::NotFound
    })
}
