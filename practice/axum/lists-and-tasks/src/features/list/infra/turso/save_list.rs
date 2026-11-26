use toasty::Db;

use super::list_row::ListRow;
use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError, domain::list::List,
};

pub(super) async fn save_list(database: &Db, list: &List) -> Result<(), ListRepositoryError> {
    ListRow::create()
        .id(list.id.to_string())
        .name(list.name.as_str())
        .exec(&mut database.clone())
        .await?;
    Ok(())
}
