use sqlx::SqlitePool;

use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId},
    infra::repositories::sqlite::list_row::ListRow,
};

pub async fn find_list(
    database: &SqlitePool,
    id: ListId,
) -> Result<Option<List>, ListRepositoryError> {
    let row = sqlx::query_as::<_, ListRow>("SELECT id, name FROM lists WHERE id = ?1")
        .bind(id.to_string())
        .fetch_optional(database)
        .await?;
    row.map(ListRow::into_list).transpose()
}
