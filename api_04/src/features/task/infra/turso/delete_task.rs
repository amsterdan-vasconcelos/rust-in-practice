use toasty::{Db, sql};

use crate::{
    features::task::{
        app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepositoryError},
        domain::task_id::TaskId,
    },
    features::user::domain::user_id::UserId,
    infra::turso::database::connect,
};

pub(super) async fn delete_task(
    pool: &Db,
    owner_id: UserId,
    id: TaskId,
) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
    let mut connection = connect(pool).await?;
    let affected = sql::statement(
        "DELETE FROM tasks WHERE id = ?1
         AND EXISTS (
             SELECT 1 FROM lists WHERE lists.id = tasks.list_id AND owner_id = ?2
         )",
    )
    .bind(id.to_string())
    .bind(owner_id.to_string())
    .exec(&mut connection)
    .await?;

    Ok(if affected > 0 {
        DeleteTaskOutcome::Deleted
    } else {
        DeleteTaskOutcome::NotFound
    })
}
