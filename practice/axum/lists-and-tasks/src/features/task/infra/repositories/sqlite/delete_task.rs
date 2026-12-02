use sqlx::SqlitePool;

use crate::features::task::{
    app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepositoryError},
    domain::task_id::TaskId,
};

pub async fn delete_task(
    database: &SqlitePool,
    id: TaskId,
) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
    let result = sqlx::query("DELETE FROM tasks WHERE id = ?1")
        .bind(id.to_string())
        .execute(database)
        .await?;

    Ok(if result.rows_affected() > 0 {
        DeleteTaskOutcome::Deleted
    } else {
        DeleteTaskOutcome::NotFound
    })
}
