use sqlx::SqlitePool;

use crate::features::user::{
    app::interfaces::user_repository::{SaveUserOutcome, UserRepositoryError},
    domain::user::User,
};

pub async fn save_user(
    pool: &SqlitePool,
    user: &User,
) -> Result<SaveUserOutcome, UserRepositoryError> {
    let affected = sqlx::query(
        "INSERT INTO users (id, name, email, password_hash)
         VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(email) DO NOTHING",
    )
    .bind(user.id.to_string())
    .bind(user.name.as_str())
    .bind(user.email.as_str())
    .bind(user.password_hash.as_str())
    .execute(pool)
    .await?;

    Ok(if affected.rows_affected() > 0 {
        SaveUserOutcome::Created
    } else {
        SaveUserOutcome::EmailAlreadyExists
    })
}
