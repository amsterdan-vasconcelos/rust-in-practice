use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TaskName(String);

#[derive(Debug, Error)]
pub enum TaskNameError {
    #[error("o nome da tarefa não pode ser vazio")]
    Empty,

    #[error("o nome não pode exceder {} caracteres", TaskName::MAX_LENGTH)]
    TooLong,
}

impl TaskName {
    pub const MAX_LENGTH: usize = 200;

    pub fn as_str(&self) -> &str {
        &self.0
    }

    pub fn into_inner(self) -> String {
        self.0
    }
}

impl TryFrom<String> for TaskName {
    type Error = TaskNameError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        let trimmed = value.trim();

        if trimmed.is_empty() {
            return Err(TaskNameError::Empty);
        }

        if trimmed.chars().count() > Self::MAX_LENGTH {
            return Err(TaskNameError::TooLong);
        }

        let name = if trimmed.len() == value.len() {
            value
        } else {
            trimmed.to_owned()
        };

        Ok(Self(name))
    }
}
