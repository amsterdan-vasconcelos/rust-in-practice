use sqlx::SqlitePool;

use crate::features::task::app::interfaces::task_repository::DeleteTaskOutcome;

pub async fn delete_task(database: &SqlitePool, id: &str) -> Result<DeleteTaskOutcome, String> {
    let result = sqlx::query("DELETE FROM tasks WHERE id = ?1")
        .bind(id)
        .execute(database)
        .await
        .map_err(|_| "não foi possível excluir a tarefa".to_string())?;

    Ok(if result.rows_affected() > 0 {
        DeleteTaskOutcome::Deleted
    } else {
        DeleteTaskOutcome::NotFound
    })
}
