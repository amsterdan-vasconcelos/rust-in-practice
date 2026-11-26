use crate::features::user::{
    app::interfaces::user_repository::UserRepositoryError,
    domain::{
        user::User, user_email::UserEmail, user_id::UserId, user_name::UserName,
        user_password_hash::UserPasswordHash,
    },
};

#[derive(toasty::Model)]
#[table = "users"]
pub struct UserRow {
    #[key]
    id: String,
    name: String,
    email: String,
    password_hash: String,
}

impl UserRow {
    pub(super) fn into_user(self) -> Result<User, UserRepositoryError> {
        let id: UserId = self
            .id
            .parse()
            .map_err(|error| UserRepositoryError::Persistence(Box::new(error)))?;

        let name = UserName::try_from(self.name)
            .map_err(|error| UserRepositoryError::Persistence(Box::new(error)))?;

        let email = UserEmail::try_from(self.email)
            .map_err(|error| UserRepositoryError::Persistence(Box::new(error)))?;

        let password_hash = UserPasswordHash::try_from(self.password_hash)
            .map_err(|error| UserRepositoryError::Persistence(Box::new(error)))?;

        Ok(User {
            id,
            name,
            email,
            password_hash,
        })
    }
}
