use crate::features::task::domain::task::Task;

#[derive(Debug, toasty::Model)]
#[table = "tasks"]
pub struct TaskRow {
    #[key]
    id: String,
    name: String,
    description: Option<String>,
}

impl TaskRow {
    pub(super) fn into_task(self) -> Result<Task, String> {
        Task::new(self.id, self.name, self.description)
    }
}
