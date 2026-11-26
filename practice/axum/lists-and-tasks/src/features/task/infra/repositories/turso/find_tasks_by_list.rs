use crate::{
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::TaskRepositoryError, domain::task::Task,
            infra::repositories::turso::task_row::TaskRow,
        },
    },
    infra::database::turso::connection::connect,
    shared::pagination::Pagination,
};

use toasty::{Db, schema::Load, sql, stmt::Value};

pub(super) const SQL: &str =
    "SELECT tasks_page.id, tasks_page.list_id, tasks_page.name, tasks_page.description
             FROM lists
             LEFT JOIN (
                 SELECT id, list_id, name, description FROM tasks
                 WHERE list_id = ?1
                 ORDER BY name, id LIMIT ?2 OFFSET ?3
             ) AS tasks_page ON tasks_page.list_id = lists.id
             WHERE lists.id = ?1
             ORDER BY tasks_page.name, tasks_page.id";

pub async fn find_tasks_by_list(
    database: &Db,
    list_id: ListId,
    pagination: Pagination,
) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
    let mut connection = connect(database).await?;
    let rows = sql::query(SQL)
        .bind(list_id.to_string())
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .exec(&mut connection)
        .await?;
    let Some(first) = rows.first() else {
        return Ok(None);
    };

    // O LEFT JOIN mantém uma linha com campos nulos para uma lista sem tarefas.
    if first.as_record().and_then(|row| row.first()) == Some(&Value::Null) {
        return Ok(Some(Vec::new()));
    }

    rows.into_iter()
        .map(|row| TaskRow::load(row)?.into_task())
        .collect::<Result<Vec<_>, _>>()
        .map(Some)
}
