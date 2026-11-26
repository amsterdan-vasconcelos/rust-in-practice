use crate::{
    features::task::{
        app::interfaces::task_repository::TaskRepositoryError,
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
        infra::repositories::turso::task_row::TaskRow,
    },
    infra::database::turso::connection::connect,
};
use toasty::{
    Db,
    schema::{Load, db::Type},
    sql,
};

pub async fn update_task(
    database: &Db,
    id: TaskId,
    name: &TaskName,
    description: Option<&TaskDescription>,
) -> Result<Option<Task>, TaskRepositoryError> {
    let mut connection = connect(database).await?;
    let mut transaction = connection.transaction().await?;
    let description = description.map(TaskDescription::as_str);

    let rows = sql::query(
        "UPDATE tasks SET name = ?1, description = ?2 WHERE id = ?3
         RETURNING id, list_id, name, description",
    )
    .bind(name.as_str())
    .bind_typed(description, Type::Text)
    .bind(id.to_string())
    .exec(&mut transaction)
    .await?;

    // Valide a tarefa retornada antes de confirmar a atualização.
    let updated = rows
        .into_iter()
        .next()
        .map(|row| TaskRow::load(row)?.into_task())
        .transpose()?;
    transaction.commit().await?;
    Ok(updated)
}
