use toasty::Db;

use crate::features::task::{
    app::interfaces::task_repository::UpdateTaskOutcome, domain::task::Task,
};

pub(super) async fn update_task(database: &Db, task: &Task) -> Result<UpdateTaskOutcome, String> {
    let mut database = database.clone();
    let affected =
        toasty::sql::statement("UPDATE tasks SET name = ?1, description = ?2 WHERE id = ?3")
            .bind(task.name.as_str())
            .bind_typed(task.description.clone(), toasty::schema::db::Type::Text)
            .bind(task.id.as_str())
            .exec(&mut database)
            .await
            .map_err(|_| "não foi possível atualizar a tarefa".to_string())?;

    Ok(if affected > 0 {
        UpdateTaskOutcome::Updated
    } else {
        UpdateTaskOutcome::NotFound
    })
}
