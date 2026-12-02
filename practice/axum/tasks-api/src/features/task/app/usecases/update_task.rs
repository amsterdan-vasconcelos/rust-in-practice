use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
};

pub struct UpdateTask<R> {
    repository: R,
}

impl<R: TaskRepository> UpdateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        id: String,
        name: String,
        description: Option<String>,
    ) -> Result<Option<Task>, String> {
        let task = Task::new(id, name, description)?;

        match self.repository.update(&task).await? {
            UpdateTaskOutcome::Updated => Ok(Some(task)),
            UpdateTaskOutcome::NotFound => Ok(None),
        }
    }
}
