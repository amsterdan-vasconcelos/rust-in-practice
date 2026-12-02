use sqlx::SqlitePool;

use crate::features::task::{
    app::interfaces::task_repository::UpdateTaskOutcome, domain::task::Task,
};

pub async fn update_task(database: &SqlitePool, task: &Task) -> Result<UpdateTaskOutcome, String> {
    let result = sqlx::query("UPDATE tasks SET name = ?1, description = ?2 WHERE id = ?3")
        .bind(task.name.as_str())
        .bind(task.description.as_deref())
        .bind(task.id.as_str())
        .execute(database)
        .await
        .map_err(|_| "não foi possível atualizar a tarefa".to_string())?;

    Ok(if result.rows_affected() > 0 {
        UpdateTaskOutcome::Updated
    } else {
        UpdateTaskOutcome::NotFound
    })
}
