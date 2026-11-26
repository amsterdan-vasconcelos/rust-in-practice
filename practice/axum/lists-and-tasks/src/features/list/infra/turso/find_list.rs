use toasty::Db;

use super::list_row::ListRow;
use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId},
};

pub(super) async fn find_list(
    database: &Db,
    id: ListId,
) -> Result<Option<List>, ListRepositoryError> {
    let row = ListRow::all()
        .filter(ListRow::fields().id().eq(id.to_string()))
        .first()
        .exec(&mut database.clone())
        .await?;
    row.map(ListRow::into_list).transpose()
}
