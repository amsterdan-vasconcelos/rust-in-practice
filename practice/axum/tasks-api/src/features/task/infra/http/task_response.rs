use serde::Serialize;

use crate::features::task::domain::task::Task;

#[derive(Serialize)]
pub struct TaskResponse {
    id: String,
    name: String,
    description: Option<String>,
}

impl From<Task> for TaskResponse {
    fn from(task: Task) -> Self {
        Self {
            id: task.id,
            name: task.name,
            description: task.description,
        }
    }
}
