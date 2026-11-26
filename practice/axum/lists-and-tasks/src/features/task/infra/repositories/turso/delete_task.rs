use crate::{
    features::task::{
        app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepositoryError},
        domain::task_id::TaskId,
    },
    infra::database::turso::connection::connect,
};
use toasty::{Db, sql};

pub async fn delete_task(
    database: &Db,
    id: TaskId,
) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
    let mut connection = connect(database).await?;
    let affected = sql::statement("DELETE FROM tasks WHERE id = ?1")
        .bind(id.to_string())
        .exec(&mut connection)
        .await?;

    Ok(if affected > 0 {
        DeleteTaskOutcome::Deleted
    } else {
        DeleteTaskOutcome::NotFound
    })
}
