use sqlx::SqlitePool;

use crate::{
    features::task::{
        app::interfaces::task_repository::{SaveTaskOutcome, TaskRepositoryError},
        domain::task::Task,
    },
    features::user::domain::user_id::UserId,
};

pub async fn save_task(
    pool: &SqlitePool,
    owner_id: UserId,
    task: &Task,
) -> Result<SaveTaskOutcome, TaskRepositoryError> {
    let description = task
        .description
        .as_ref()
        .map(|description| description.as_str());

    let inserted = sqlx::query(
        "INSERT INTO tasks (id, list_id, name, description)
         SELECT ?1, ?2, ?3, ?4
         WHERE EXISTS (SELECT 1 FROM lists WHERE id = ?2 AND owner_id = ?5)",
    )
    .bind(task.id.to_string())
    .bind(task.list_id.to_string())
    .bind(task.name.as_str())
    .bind(description)
    .bind(owner_id.to_string())
    .execute(pool)
    .await?;

    if inserted.rows_affected() == 0 {
        Ok(SaveTaskOutcome::ListNotFound)
    } else {
        Ok(SaveTaskOutcome::Created)
    }
}
