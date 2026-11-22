use crate::features::{
    list::domain::list_id::ListId,
    task::{
        app::interfaces::task_repository::TaskRepositoryError,
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
    },
};

#[derive(Debug, toasty::Model)]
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
            .map_err(|_| TaskRepositoryError::Persistence)?;
        let list_id: ListId = self
            .list_id
            .parse()
            .map_err(|_| TaskRepositoryError::Persistence)?;
        let name = TaskName::try_from(self.name).map_err(|_| TaskRepositoryError::Persistence)?;
        let description = match self.description {
            Some(text) => {
                let description = TaskDescription::try_from(text)
                    .map_err(|_| TaskRepositoryError::Persistence)?;

                Some(description)
            }
            None => None,
        };

        Ok(Task {
            id,
            list_id,
            name,
            description,
        })
    }
}
