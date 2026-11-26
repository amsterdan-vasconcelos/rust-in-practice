use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepositoryError, UpdateListOutcome},
        domain::{list_id::ListId, list_name::ListName},
    },
    infra::turso::database::connection::connect,
};

use toasty::{Db, sql};

pub(super) async fn update_list(
    database: &Db,
    id: ListId,
    name: &ListName,
) -> Result<UpdateListOutcome, ListRepositoryError> {
    let mut connection = connect(database).await?;
    let id = id.to_string();
    let affected = sql::statement("UPDATE lists SET name = ?1 WHERE id = ?2")
        .bind(name.as_str())
        .bind(id.as_str())
        .exec(&mut connection)
        .await?;

    Ok(if affected > 0 {
        UpdateListOutcome::Updated
    } else {
        UpdateListOutcome::NotFound
    })
}
