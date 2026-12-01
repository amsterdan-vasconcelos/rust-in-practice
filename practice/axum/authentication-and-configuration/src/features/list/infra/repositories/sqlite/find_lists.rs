use sqlx::SqlitePool;

use crate::{
    features::{
        list::{
            app::interfaces::list_repository::ListRepositoryError, domain::list::List,
            infra::repositories::sqlite::list_row::ListRow,
        },
        user::domain::user_id::UserId,
    },
    shared::pagination::Pagination,
};

pub const SQL: &str =
    "SELECT id, name FROM lists WHERE owner_id = ?1 ORDER BY name, id LIMIT ?2 OFFSET ?3";

pub async fn find_lists(
    pool: &SqlitePool,
    owner_id: UserId,
    pagination: Pagination,
) -> Result<Vec<List>, ListRepositoryError> {
    let rows = sqlx::query_as::<_, ListRow>(SQL)
        .bind(owner_id.to_string())
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .fetch_all(pool)
        .await?;

    rows.into_iter().map(ListRow::into_list).collect()
}
