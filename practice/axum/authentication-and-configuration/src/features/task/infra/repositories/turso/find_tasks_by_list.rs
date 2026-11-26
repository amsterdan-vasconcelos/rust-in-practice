use toasty::Db;

use crate::{
    features::user::domain::user_id::UserId,
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::TaskRepositoryError, domain::task::Task,
            infra::repositories::turso::task_row::TaskRow,
        },
    },
    infra::database::turso::connect,
    shared::pagination::Pagination,
};

use toasty::{schema::Load, sql, stmt::Value};

pub const SQL: &str =
    "SELECT tasks_page.id, tasks_page.list_id, tasks_page.name, tasks_page.description
             FROM lists
             LEFT JOIN (
                 SELECT id, list_id, name, description FROM tasks
                 WHERE list_id = ?1
                 ORDER BY name, id LIMIT ?2 OFFSET ?3
             ) AS tasks_page ON tasks_page.list_id = lists.id
             WHERE lists.id = ?1 AND lists.owner_id = ?4
             ORDER BY tasks_page.name, tasks_page.id";

pub(super) async fn find_tasks_by_list(
    pool: &Db,
    owner_id: UserId,
    list_id: ListId,
    pagination: Pagination,
) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
    let mut db = connect(pool).await?;
    let rows = sql::query(SQL)
        .bind(list_id.to_string())
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .bind(owner_id.to_string())
        .exec(&mut db)
        .await?;
    let Some(first) = rows.first() else {
        return Ok(None);
    };

    // Uma lista existente sem tarefas produz uma linha com as colunas nulas.
    if first
        .as_record()
        .is_some_and(|record| record[0] == Value::Null)
    {
        return Ok(Some(Vec::new()));
    }

    rows.into_iter()
        .map(|row| TaskRow::load(row)?.into_task())
        .collect::<Result<Vec<_>, _>>()
        .map(Some)
}
