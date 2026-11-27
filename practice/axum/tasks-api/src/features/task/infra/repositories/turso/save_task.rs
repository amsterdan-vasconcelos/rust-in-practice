use toasty::Db;

use crate::features::task::domain::task::Task;

use crate::features::task::infra::repositories::turso::task_row::TaskRow;

pub(super) async fn save_task(database: &Db, task: &Task) -> Result<(), String> {
    let mut database = database.clone();
    let mut insert = TaskRow::create()
        .id(task.id.as_str())
        .name(task.name.as_str());

    if let Some(description) = task.description.as_deref() {
        insert = insert.description(description);
    }

    insert
        .exec(&mut database)
        .await
        .map_err(|_| "não foi possível salvar a tarefa".to_string())?;

    Ok(())
}
