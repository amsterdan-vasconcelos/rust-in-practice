use crate::features::task::domain::task::Task;

#[derive(Debug, toasty::Model)]
#[table = "tasks"]
pub(super) struct TaskRow {
    #[key]
    pub(super) id: String,
    pub(super) name: String,
    pub(super) description: Option<String>,
}

impl TaskRow {
    pub(super) fn into_task(self) -> Result<Task, String> {
        Task::new(self.id, self.name, self.description)
    }
}
