use crate::{
    features::user::{
        app::{
            interfaces::user_repository::UserRepositoryError,
            usecases::{sign_in::SignInError, sign_up::SignUpError},
        },
        domain::{
            user_email::UserEmailError, user_name::UserNameError, user_password::UserPasswordError,
        },
        infra::sessions::SessionError,
    },
    infra::http::error::ApiError,
};

impl From<UserRepositoryError> for ApiError {
    fn from(error: UserRepositoryError) -> Self {
        match error {
            error @ UserRepositoryError::Busy(_) => Self::ServiceUnavailable(Box::new(error)),
            error => Self::Internal(Box::new(error)),
        }
    }
}

impl From<SessionError> for ApiError {
    fn from(error: SessionError) -> Self {
        match error {
            SessionError::Repository(error) => error.into(),
            error => Self::Internal(Box::new(error)),
        }
    }
}

impl From<UserNameError> for ApiError {
    fn from(error: UserNameError) -> Self {
        Self::BadRequest(error.to_string())
    }
}

impl From<UserEmailError> for ApiError {
    fn from(error: UserEmailError) -> Self {
        Self::BadRequest(error.to_string())
    }
}

impl From<UserPasswordError> for ApiError {
    fn from(error: UserPasswordError) -> Self {
        Self::BadRequest(error.to_string())
    }
}

impl From<SignUpError> for ApiError {
    fn from(error: SignUpError) -> Self {
        match error {
            SignUpError::EmailAlreadyExists => Self::Conflict("email já cadastrado".to_string()),
            SignUpError::UserRepository(error @ UserRepositoryError::Busy(_)) => {
                Self::ServiceUnavailable(Box::new(error))
            }
            error => Self::Internal(Box::new(error)),
        }
    }
}

impl From<SignInError> for ApiError {
    fn from(error: SignInError) -> Self {
        match error {
            SignInError::InvalidCredentials => Self::Unauthorized(error.to_string()),
            SignInError::UserRepository(error @ UserRepositoryError::Busy(_)) => {
                Self::ServiceUnavailable(Box::new(error))
            }
            error => Self::Internal(Box::new(error)),
        }
    }
}
