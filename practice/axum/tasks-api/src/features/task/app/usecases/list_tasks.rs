use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};

pub struct ListTasks<R> {
    repository: R,
}

impl<R: TaskRepository> ListTasks<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self) -> Result<Vec<Task>, String> {
        self.repository.find_all().await
    }
}
