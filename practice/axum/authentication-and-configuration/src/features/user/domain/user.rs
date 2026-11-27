use crate::features::user::domain::{
    user_email::UserEmail, user_id::UserId, user_name::UserName,
    user_password_hash::UserPasswordHash,
};

#[derive(Clone)]
pub struct User {
    pub id: UserId,
    pub name: UserName,
    pub email: UserEmail,
    pub password_hash: UserPasswordHash,
}
