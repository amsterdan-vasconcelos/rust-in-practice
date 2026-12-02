use uuid::Uuid;

use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};

pub struct CreateTask<R> {
    repository: R,
}

impl<R: TaskRepository> CreateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, name: String, description: Option<String>) -> Result<Task, String> {
        let id = Uuid::new_v4().to_string();

        let task = Task::new(id, name, description)?;

        self.repository.save(&task).await?;

        Ok(task)
    }
}
