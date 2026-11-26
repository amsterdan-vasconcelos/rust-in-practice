use toasty::Db;

use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError, domain::list::List,
    infra::repositories::turso::list_row::ListRow,
};

pub async fn save_list(database: &Db, list: &List) -> Result<(), ListRepositoryError> {
    ListRow::create()
        .id(list.id.to_string())
        .name(list.name.as_str())
        .exec(&mut database.clone())
        .await?;
    Ok(())
}
