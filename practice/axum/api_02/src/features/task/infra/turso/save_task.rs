use crate::{
    features::task::{
        app::interfaces::task_repository::{SaveTaskOutcome, TaskRepositoryError},
        domain::task::Task,
    },
    infra::turso::database::connection::connect,
};

use toasty::{Db, schema::db::Type, sql};

pub(super) async fn save_task(
    database: &Db,
    task: &Task,
) -> Result<SaveTaskOutcome, TaskRepositoryError> {
    let mut connection = connect(database).await?;
    let description = task
        .description
        .as_ref()
        .map(|description| description.as_str());

    let inserted = sql::statement(
        "INSERT INTO tasks (id, list_id, name, description)
         SELECT ?1, ?2, ?3, ?4
         WHERE EXISTS (SELECT 1 FROM lists WHERE id = ?2)",
    )
    .bind(task.id.to_string())
    .bind(task.list_id.to_string())
    .bind(task.name.as_str())
    .bind_typed(description, Type::Text)
    .exec(&mut connection)
    .await?;

    if inserted == 0 {
        Ok(SaveTaskOutcome::ListNotFound)
    } else {
        Ok(SaveTaskOutcome::Created)
    }
}
