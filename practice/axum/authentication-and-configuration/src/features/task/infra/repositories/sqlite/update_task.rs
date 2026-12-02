use sqlx::SqlitePool;

use crate::{
    features::task::{
        app::interfaces::task_repository::{DescriptionChange, TaskRepositoryError},
        domain::{task::Task, task_id::TaskId, task_name::TaskName},
        infra::repositories::sqlite::task_row::TaskRow,
    },
    features::user::domain::user_id::UserId,
};

pub async fn update_task(
    pool: &SqlitePool,
    owner_id: UserId,
    id: TaskId,
    name: &TaskName,
    description: &DescriptionChange,
) -> Result<Option<Task>, TaskRepositoryError> {
    let (change_description, description) = match description {
        DescriptionChange::Keep => (false, None),
        DescriptionChange::Clear => (true, None),
        DescriptionChange::Set(value) => (true, Some(value.as_str())),
    };

    let mut transaction = pool.begin().await?;

    let row = sqlx::query_as::<_, TaskRow>(
        "UPDATE tasks
         SET name = ?1, description = CASE WHEN ?2 THEN ?3 ELSE description END
         WHERE id = ?4
         AND EXISTS (
             SELECT 1 FROM lists WHERE lists.id = tasks.list_id AND owner_id = ?5
         )
         RETURNING id, list_id, name, description",
    )
    .bind(name.as_str())
    .bind(change_description)
    .bind(description)
    .bind(id.to_string())
    .bind(owner_id.to_string())
    .fetch_optional(&mut *transaction)
    .await?;
    let updated = row.map(TaskRow::into_task).transpose()?;

    transaction.commit().await?;
    Ok(updated)
}
