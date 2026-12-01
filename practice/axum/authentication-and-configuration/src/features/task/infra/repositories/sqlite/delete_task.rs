use sqlx::SqlitePool;

use crate::{
    features::task::{
        app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepositoryError},
        domain::task_id::TaskId,
    },
    features::user::domain::user_id::UserId,
};

pub async fn delete_task(
    pool: &SqlitePool,
    owner_id: UserId,
    id: TaskId,
) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
    let affected = sqlx::query(
        "DELETE FROM tasks WHERE id = ?1
         AND EXISTS (
             SELECT 1 FROM lists WHERE lists.id = tasks.list_id AND owner_id = ?2
         )",
    )
    .bind(id.to_string())
    .bind(owner_id.to_string())
    .execute(pool)
    .await?;

    Ok(if affected.rows_affected() > 0 {
        DeleteTaskOutcome::Deleted
    } else {
        DeleteTaskOutcome::NotFound
    })
}
