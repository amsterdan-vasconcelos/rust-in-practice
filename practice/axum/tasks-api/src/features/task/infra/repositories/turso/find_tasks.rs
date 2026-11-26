use toasty::Db;

use crate::features::task::{domain::task::Task, infra::repositories::turso::task_row::TaskRow};

pub async fn find_tasks(database: &Db) -> Result<Vec<Task>, String> {
    let mut database = database.clone();
    let fields = TaskRow::fields();
    let rows = TaskRow::all()
        .order_by((fields.name().asc(), fields.id().asc()))
        .exec(&mut database)
        .await
        .map_err(|_| "não foi possível consultar as tarefas".to_string())?;

    rows.into_iter().map(TaskRow::into_task).collect()
}
