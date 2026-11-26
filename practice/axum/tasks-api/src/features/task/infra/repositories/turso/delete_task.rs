use toasty::Db;

use crate::features::task::app::interfaces::task_repository::DeleteTaskOutcome;

pub(super) async fn delete_task(database: &Db, id: &str) -> Result<DeleteTaskOutcome, String> {
    let mut database = database.clone();
    let affected = toasty::sql::statement("DELETE FROM tasks WHERE id = ?1")
        .bind(id)
        .exec(&mut database)
        .await
        .map_err(|_| "não foi possível excluir a tarefa".to_string())?;

    Ok(if affected > 0 {
        DeleteTaskOutcome::Deleted
    } else {
        DeleteTaskOutcome::NotFound
    })
}
