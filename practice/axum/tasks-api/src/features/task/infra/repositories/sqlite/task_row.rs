use crate::features::task::domain::task::Task;

#[derive(Debug, sqlx::FromRow)]
pub struct TaskRow {
    id: String,
    name: String,
    description: Option<String>,
}

impl TaskRow {
    pub fn into_task(self) -> Result<Task, String> {
        Task::new(self.id, self.name, self.description)
    }
}
