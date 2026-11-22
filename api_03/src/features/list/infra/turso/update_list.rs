use toasty::{Db, sql};

use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepositoryError, UpdateListOutcome},
        domain::{list_id::ListId, list_name::ListName},
    },
    features::user::domain::user_id::UserId,
    infra::turso::database::connect,
};

pub(super) async fn update_list(
    pool: &Db,
    owner_id: UserId,
    id: ListId,
    name: &ListName,
) -> Result<UpdateListOutcome, ListRepositoryError> {
    let mut connection = connect(pool).await?;
    let affected = sql::statement("UPDATE lists SET name = ?1 WHERE id = ?2 AND owner_id = ?3")
        .bind(name.as_str())
        .bind(id.to_string())
        .bind(owner_id.to_string())
        .exec(&mut connection)
        .await?;

    Ok(if affected > 0 {
        UpdateListOutcome::Updated
    } else {
        UpdateListOutcome::NotFound
    })
}
