use toasty::Db;

use crate::{
    features::{
        list::{
            app::interfaces::list_repository::ListRepositoryError, domain::list::List,
            infra::repositories::turso::list_row::ListRow,
        },
        user::domain::user_id::UserId,
    },
    infra::database::turso::connect,
};

pub async fn save_list(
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
