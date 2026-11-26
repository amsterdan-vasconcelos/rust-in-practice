use toasty::Db;

use super::list_row::ListRow;

use crate::{
    features::{
        list::{
            app::interfaces::list_repository::ListRepositoryError,
            domain::{list::List, list_id::ListId},
        },
        user::domain::user_id::UserId,
    },
    infra::turso::database::connect,
};

pub(super) async fn find_list(
    pool: &Db,
    owner_id: UserId,
    id: ListId,
) -> Result<Option<List>, ListRepositoryError> {
    let mut db = connect(pool).await?;
    let fields = ListRow::fields();
    let row = ListRow::all()
        .filter(
            fields
                .id()
                .eq(id.to_string())
                .and(fields.owner_id().eq(owner_id.to_string())),
        )
        .first()
        .exec(&mut db)
        .await?;
    row.map(ListRow::into_list).transpose()
}
