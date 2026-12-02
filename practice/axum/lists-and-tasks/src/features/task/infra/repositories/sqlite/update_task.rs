use sqlx::SqlitePool;

use crate::features::task::{
    app::interfaces::task_repository::TaskRepositoryError,
    domain::{task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
    infra::repositories::sqlite::task_row::TaskRow,
};

pub async fn update_task(
    database: &SqlitePool,
    id: TaskId,
    name: &TaskName,
    description: Option<&TaskDescription>,
) -> Result<Option<Task>, TaskRepositoryError> {
    let mut transaction = database.begin().await?;
    let description = description.map(TaskDescription::as_str);

    let row = sqlx::query_as::<_, TaskRow>(
        "UPDATE tasks SET name = ?1, description = ?2 WHERE id = ?3
         RETURNING id, list_id, name, description",
    )
    .bind(name.as_str())
    .bind(description)
    .bind(id.to_string())
    .fetch_optional(&mut *transaction)
    .await?;

    // Valide a tarefa retornada antes de confirmar a atualização.
    let updated = row.map(TaskRow::into_task).transpose()?;
    transaction.commit().await?;
    Ok(updated)
}
