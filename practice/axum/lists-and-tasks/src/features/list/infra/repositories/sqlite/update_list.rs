use sqlx::SqlitePool;

use crate::features::list::{
    app::interfaces::list_repository::{ListRepositoryError, UpdateListOutcome},
    domain::{list_id::ListId, list_name::ListName},
};

pub async fn update_list(
    database: &SqlitePool,
    id: ListId,
    name: &ListName,
) -> Result<UpdateListOutcome, ListRepositoryError> {
    let result = sqlx::query("UPDATE lists SET name = ?1 WHERE id = ?2")
        .bind(name.as_str())
        .bind(id.to_string())
        .execute(database)
        .await?;

    Ok(if result.rows_affected() > 0 {
        UpdateListOutcome::Updated
    } else {
        UpdateListOutcome::NotFound
    })
}
