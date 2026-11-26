use toasty::{Db, sql};

use crate::{
    features::list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepositoryError},
        domain::list_id::ListId,
    },
    features::user::domain::user_id::UserId,
    infra::turso::database::connect,
};

pub(super) async fn delete_list(
    pool: &Db,
    owner_id: UserId,
    id: ListId,
) -> Result<DeleteListOutcome, ListRepositoryError> {
    let mut connection = connect(pool).await?;
    let affected = sql::statement("DELETE FROM lists WHERE id = ?1 AND owner_id = ?2")
        .bind(id.to_string())
        .bind(owner_id.to_string())
        .exec(&mut connection)
        .await?;

    Ok(if affected > 0 {
        DeleteListOutcome::Deleted
    } else {
        DeleteListOutcome::NotFound
    })
}
