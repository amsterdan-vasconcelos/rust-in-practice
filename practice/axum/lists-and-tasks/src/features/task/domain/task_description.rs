use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TaskDescription(String);

#[derive(Debug, Error)]
pub enum TaskDescriptionError {
    #[error(
        "a descrição não pode exceder {} caracteres",
        TaskDescription::MAX_LENGTH
    )]
    TooLong,
}

impl TaskDescription {
    pub const MAX_LENGTH: usize = 5_000;

    pub fn as_str(&self) -> &str {
        &self.0
    }

    pub fn into_inner(self) -> String {
        self.0
    }
}

impl TryFrom<String> for TaskDescription {
    type Error = TaskDescriptionError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        if value.chars().count() > Self::MAX_LENGTH {
            return Err(TaskDescriptionError::TooLong);
        }
        Ok(Self(value))
    }
}
