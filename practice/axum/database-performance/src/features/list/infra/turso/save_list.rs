use toasty::Db;

use super::list_row::ListRow;

use crate::{
    features::{
        list::{app::interfaces::list_repository::ListRepositoryError, domain::list::List},
        user::domain::user_id::UserId,
    },
    infra::turso::database::connect,
};

pub(super) async fn save_list(
    pool: &Db,
    owner_id: UserId,
    list: &List,
) -> Result<(), ListRepositoryError> {
    let mut db = connect(pool).await?;
    ListRow::create()
        .id(list.id.to_string())
        .name(list.name.as_str())
        .owner_id(owner_id.to_string())
        .exec(&mut db)
        .await?;
    Ok(())
}
