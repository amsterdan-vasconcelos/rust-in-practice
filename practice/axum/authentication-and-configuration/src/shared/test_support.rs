use crate::features::user::domain::user_id::UserId;

pub const TEST_USER_ID: &str = "b868e006-a5d7-491b-b9cd-db47661d6e62";

pub fn test_user_id() -> UserId {
    TEST_USER_ID
        .parse()
        .expect("o ID de teste deveria ser válido")
}
