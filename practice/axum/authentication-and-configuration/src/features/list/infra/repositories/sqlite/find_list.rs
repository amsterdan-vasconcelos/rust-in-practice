use sqlx::SqlitePool;

use crate::features::{
    list::{
        app::interfaces::list_repository::ListRepositoryError,
        domain::{list::List, list_id::ListId},
        infra::repositories::sqlite::list_row::ListRow,
    },
    user::domain::user_id::UserId,
};

pub async fn find_list(
    pool: &SqlitePool,
    owner_id: UserId,
    id: ListId,
) -> Result<Option<List>, ListRepositoryError> {
    let row =
        sqlx::query_as::<_, ListRow>("SELECT id, name FROM lists WHERE id = ?1 AND owner_id = ?2")
            .bind(id.to_string())
            .bind(owner_id.to_string())
            .fetch_optional(pool)
            .await?;

    row.map(ListRow::into_list).transpose()
}
