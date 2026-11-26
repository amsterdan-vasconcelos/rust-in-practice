use toasty::{Db, schema::Load, sql};

use crate::{
    features::list::{
        app::interfaces::list_repository::ListRepositoryError, domain::list::List,
        infra::repositories::turso::list_row::ListRow,
    },
    shared::pagination::Pagination,
};

pub(super) const SQL: &str = "SELECT id, name FROM lists ORDER BY name, id LIMIT ?1 OFFSET ?2";

pub async fn find_lists(
    database: &Db,
    pagination: Pagination,
) -> Result<Vec<List>, ListRepositoryError> {
    let rows = sql::query(SQL)
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .exec(&mut database.clone())
        .await?;
    rows.into_iter()
        .map(|row| ListRow::load(row)?.into_list())
        .collect()
}
