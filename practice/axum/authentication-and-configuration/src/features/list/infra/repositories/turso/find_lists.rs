use toasty::{Db, schema::Load, sql};

use crate::{
    features::{
        list::{
            app::interfaces::list_repository::ListRepositoryError, domain::list::List,
            infra::repositories::turso::list_row::ListRow,
        },
        user::domain::user_id::UserId,
    },
    infra::database::turso::connect,
    shared::pagination::Pagination,
};

pub const SQL: &str =
    "SELECT id, name, owner_id FROM lists WHERE owner_id = ?1 ORDER BY name, id LIMIT ?2 OFFSET ?3";

pub(super) async fn find_lists(
    pool: &Db,
    owner_id: UserId,
    pagination: Pagination,
) -> Result<Vec<List>, ListRepositoryError> {
    let mut connection = connect(pool).await?;
    let rows = sql::query(SQL)
        .bind(owner_id.to_string())
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .exec(&mut connection)
        .await?;
    rows.into_iter()
        .map(|row| ListRow::load(row)?.into_list())
        .collect()
}
