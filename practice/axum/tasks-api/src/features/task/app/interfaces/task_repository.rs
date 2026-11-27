use crate::features::task::domain::task::Task;

#[derive(Debug, PartialEq, Eq)]
pub enum UpdateTaskOutcome {
    Updated,
    NotFound,
}

#[derive(Debug, PartialEq, Eq)]
pub enum DeleteTaskOutcome {
    Deleted,
    NotFound,
}

pub trait TaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String>;

    async fn find_all(&self) -> Result<Vec<Task>, String>;

    async fn update(&self, task: &Task) -> Result<UpdateTaskOutcome, String>;

    async fn delete(&self, id: &str) -> Result<DeleteTaskOutcome, String>;
}
