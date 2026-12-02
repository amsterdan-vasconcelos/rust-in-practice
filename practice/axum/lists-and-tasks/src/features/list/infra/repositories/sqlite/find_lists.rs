use sqlx::SqlitePool;

use crate::{
    features::list::{
        app::interfaces::list_repository::ListRepositoryError, domain::list::List,
        infra::repositories::sqlite::list_row::ListRow,
    },
    shared::pagination::Pagination,
};

pub const SQL: &str = "SELECT id, name FROM lists ORDER BY name, id LIMIT ?1 OFFSET ?2";

pub async fn find_lists(
    database: &SqlitePool,
    pagination: Pagination,
) -> Result<Vec<List>, ListRepositoryError> {
    let rows = sqlx::query_as::<_, ListRow>(SQL)
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .fetch_all(database)
        .await?;
    rows.into_iter().map(ListRow::into_list).collect()
}
