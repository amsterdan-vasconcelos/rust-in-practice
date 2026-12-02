use sqlx::SqlitePool;

use crate::features::task::{domain::task::Task, infra::repositories::sqlite::task_row::TaskRow};

pub async fn find_tasks(database: &SqlitePool) -> Result<Vec<Task>, String> {
    let rows = sqlx::query_as::<_, TaskRow>(
        "SELECT id, name, description FROM tasks ORDER BY name ASC, id ASC",
    )
    .fetch_all(database)
    .await
    .map_err(|_| "não foi possível consultar as tarefas".to_string())?;

    rows.into_iter().map(TaskRow::into_task).collect()
}
