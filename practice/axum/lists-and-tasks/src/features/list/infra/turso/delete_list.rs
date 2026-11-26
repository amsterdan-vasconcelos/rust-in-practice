use crate::{
    features::list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepositoryError},
        domain::list_id::ListId,
    },
    infra::turso::database::connection::connect,
};

use toasty::{Db, sql};

pub(super) async fn delete_list(
    database: &Db,
    id: ListId,
) -> Result<DeleteListOutcome, ListRepositoryError> {
    let mut connection = connect(database).await?;
    let id = id.to_string();
    let affected = sql::statement("DELETE FROM lists WHERE id = ?1")
        .bind(id.as_str())
        .exec(&mut connection)
        .await?;

    Ok(if affected > 0 {
        DeleteListOutcome::Deleted
    } else {
        DeleteListOutcome::NotFound
    })
}
