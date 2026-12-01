use sqlx::{FromRow, Row, SqlitePool};

use crate::{
    features::user::domain::user_id::UserId,
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::TaskRepositoryError, domain::task::Task,
            infra::repositories::sqlite::task_row::TaskRow,
        },
    },
    shared::pagination::Pagination,
};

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

pub async fn find_tasks_by_list(
    pool: &SqlitePool,
    owner_id: UserId,
    list_id: ListId,
    pagination: Pagination,
) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
    let rows = sqlx::query(SQL)
        .bind(list_id.to_string())
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .bind(owner_id.to_string())
        .fetch_all(pool)
        .await?;

    let Some(first) = rows.first() else {
        return Ok(None);
    };

    // Uma lista existente sem tarefas produz uma linha com as colunas nulas.
    if first.try_get::<Option<&str>, _>("id")?.is_none() {
        return Ok(Some(Vec::new()));
    }

    rows.iter()
        .map(|row| TaskRow::from_row(row)?.into_task())
        .collect::<Result<Vec<_>, _>>()
        .map(Some)
}
