use sqlx::SqlitePool;

use crate::features::task::domain::task::Task;

pub async fn save_task(database: &SqlitePool, task: &Task) -> Result<(), String> {
    sqlx::query("INSERT INTO tasks (id, name, description) VALUES (?1, ?2, ?3)")
        .bind(task.id.as_str())
        .bind(task.name.as_str())
        .bind(task.description.as_deref())
        .execute(database)
        .await
        .map_err(|_| "não foi possível salvar a tarefa".to_string())?;

    Ok(())
}
