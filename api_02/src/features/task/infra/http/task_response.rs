use crate::features::task::domain::task::Task;
use serde::Serialize;

#[derive(Serialize)]
pub struct TaskResponse {
    id: String,
    list_id: String,
    name: String,
    description: Option<String>,
}

impl From<Task> for TaskResponse {
    fn from(task: Task) -> Self {
        Self {
            id: task.id.to_string(),
            list_id: task.list_id.to_string(),
            name: task.name.into_inner(),
            description: task.description.map(|description| description.into_inner()),
        }
    }
}
