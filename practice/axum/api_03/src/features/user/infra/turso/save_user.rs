use toasty::{Db, sql};

use crate::{
    features::user::{
        app::interfaces::user_repository::{SaveUserOutcome, UserRepositoryError},
        domain::user::User,
    },
    infra::turso::database::connect,
};

pub(super) async fn save_user(
    pool: &Db,
    user: &User,
) -> Result<SaveUserOutcome, UserRepositoryError> {
    let mut connection = connect(pool).await?;

    let affected = sql::statement(
        "INSERT INTO users (id, name, email, password_hash)
         VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(email) DO NOTHING",
    )
    .bind(user.id.to_string())
    .bind(user.name.as_str())
    .bind(user.email.as_str())
    .bind(user.password_hash.as_str())
    .exec(&mut connection)
    .await?;

    Ok(if affected > 0 {
        SaveUserOutcome::Created
    } else {
        SaveUserOutcome::EmailAlreadyExists
    })
}
