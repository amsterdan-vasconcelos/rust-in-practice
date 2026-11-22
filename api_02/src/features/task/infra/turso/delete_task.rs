use crate::{
    features::task::{
        app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepositoryError},
        domain::task_id::TaskId,
    },
    infra::turso::database::connection::connect,
};
use toasty::{Db, sql};

pub(super) async fn delete_task(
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
