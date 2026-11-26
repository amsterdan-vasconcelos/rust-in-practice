use toasty::{Db, schema::db::Type, sql};

use crate::{
    features::task::{
        app::interfaces::task_repository::{SaveTaskOutcome, TaskRepositoryError},
        domain::task::Task,
    },
    features::user::domain::user_id::UserId,
    infra::turso::database::connect,
};

pub(super) async fn save_task(
    pool: &Db,
    owner_id: UserId,
    task: &Task,
) -> Result<SaveTaskOutcome, TaskRepositoryError> {
    let mut connection = connect(pool).await?;
    let description = task
        .description
        .as_ref()
        .map(|description| description.as_str());

    let inserted = sql::statement(
        "INSERT INTO tasks (id, list_id, name, description)
         SELECT ?1, ?2, ?3, ?4
         WHERE EXISTS (SELECT 1 FROM lists WHERE id = ?2 AND owner_id = ?5)",
    )
    .bind(task.id.to_string())
    .bind(task.list_id.to_string())
    .bind(task.name.as_str())
    .bind_typed(description, Type::Text)
    .bind(owner_id.to_string())
    .exec(&mut connection)
    .await?;

    if inserted == 0 {
        Ok(SaveTaskOutcome::ListNotFound)
    } else {
        Ok(SaveTaskOutcome::Created)
    }
}
