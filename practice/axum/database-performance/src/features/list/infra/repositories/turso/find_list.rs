use toasty::Db;

use crate::{
    features::{
        list::{
            app::interfaces::list_repository::ListRepositoryError,
            domain::{list::List, list_id::ListId},
            infra::repositories::turso::list_row::ListRow,
        },
        user::domain::user_id::UserId,
    },
    infra::database::turso::connect,
};

pub async fn find_list(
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
