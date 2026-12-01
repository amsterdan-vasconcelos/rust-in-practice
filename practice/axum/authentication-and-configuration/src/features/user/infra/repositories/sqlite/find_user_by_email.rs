use sqlx::SqlitePool;

use crate::features::user::{
    app::interfaces::user_repository::UserRepositoryError,
    domain::{user::User, user_email::UserEmail},
    infra::repositories::sqlite::user_row::UserRow,
};

pub async fn find_user_by_email(
    pool: &SqlitePool,
    email: &UserEmail,
) -> Result<Option<User>, UserRepositoryError> {
    let row = sqlx::query_as::<_, UserRow>(
        "SELECT id, name, email, password_hash FROM users WHERE email = ?1",
    )
    .bind(email.as_str())
    .fetch_optional(pool)
    .await?;

    row.map(UserRow::into_user).transpose()
}
