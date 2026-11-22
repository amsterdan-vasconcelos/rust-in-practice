use crate::features::{
    list::domain::list_id::ListId,
    task::{
        app::interfaces::task_repository::TaskRepositoryError,
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
    },
};

#[derive(toasty::Model)]
#[table = "tasks"]
pub(super) struct TaskRow {
    #[key]
    pub(super) id: String,
    pub(super) list_id: String,
    pub(super) name: String,
    pub(super) description: Option<String>,
}

impl TaskRow {
    pub(super) fn into_task(self) -> Result<Task, TaskRepositoryError> {
        let id: TaskId = self
            .id
            .parse()
            .map_err(|error| TaskRepositoryError::Persistence(Box::new(error)))?;
        let list_id: ListId = self
            .list_id
            .parse()
            .map_err(|error| TaskRepositoryError::Persistence(Box::new(error)))?;
        let name = TaskName::try_from(self.name)
            .map_err(|error| TaskRepositoryError::Persistence(Box::new(error)))?;
        let description = self
            .description
            .map(TaskDescription::try_from)
            .transpose()
            .map_err(|error| TaskRepositoryError::Persistence(Box::new(error)))?;

        Ok(Task {
            id,
            list_id,
            name,
            description,
        })
    }
}
