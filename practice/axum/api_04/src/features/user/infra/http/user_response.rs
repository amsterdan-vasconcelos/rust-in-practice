use serde::Serialize;

use crate::features::user::domain::user::User;

#[derive(Serialize, utoipa::ToSchema)]
pub struct UserResponse {
    #[schema(format = "uuid")]
    id: String,
    #[schema(max_length = 100)]
    name: String,
    #[schema(max_length = 254)]
    email: String,
}

impl From<User> for UserResponse {
    fn from(user: User) -> Self {
        Self {
            id: user.id.to_string(),
            name: user.name.into_inner(),
            email: user.email.into_inner(),
        }
    }
}
