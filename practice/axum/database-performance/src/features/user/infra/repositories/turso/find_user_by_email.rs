use toasty::Db;

use crate::{
    features::user::{
        app::interfaces::user_repository::UserRepositoryError,
        domain::{user::User, user_email::UserEmail},
        infra::repositories::turso::user_row::UserRow,
    },
    infra::database::turso::connect,
};

pub async fn find_user_by_email(
    pool: &Db,
    email: &UserEmail,
) -> Result<Option<User>, UserRepositoryError> {
    let mut db = connect(pool).await?;
    let user = UserRow::all()
        .filter(UserRow::fields().email().eq(email.as_str()))
        .first()
        .exec(&mut db)
        .await?;
    user.map(UserRow::into_user).transpose()
}
