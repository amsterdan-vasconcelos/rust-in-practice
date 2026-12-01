use sqlx::SqlitePool;

use crate::{
    features::task::{
        app::interfaces::task_repository::TaskRepositoryError,
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
        infra::repositories::sqlite::task_row::TaskRow,
    },
    features::user::domain::user_id::UserId,
};

pub async fn update_task(
    pool: &SqlitePool,
    owner_id: UserId,
    id: TaskId,
    name: &TaskName,
    description: Option<&TaskDescription>,
) -> Result<Option<Task>, TaskRepositoryError> {
    let mut transaction = pool.begin().await?;
    let description = description.map(TaskDescription::as_str);

    let row = sqlx::query_as::<_, TaskRow>(
        "UPDATE tasks SET name = ?1, description = ?2 WHERE id = ?3
         AND EXISTS (
             SELECT 1 FROM lists WHERE lists.id = tasks.list_id AND owner_id = ?4
         )
         RETURNING id, list_id, name, description",
    )
    .bind(name.as_str())
    .bind(description)
    .bind(id.to_string())
    .bind(owner_id.to_string())
    .fetch_optional(&mut *transaction)
    .await?;
    let updated = row.map(TaskRow::into_task).transpose()?;

    transaction.commit().await?;
    Ok(updated)
}
