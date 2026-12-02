use crate::{
    features::task::{
        app::interfaces::task_repository::{
            DescriptionChange, TaskRepository, TaskRepositoryError,
        },
        domain::{task::Task, task_id::TaskId, task_name::TaskName},
    },
    features::user::domain::user_id::UserId,
};

pub struct UpdateTaskCommand {
    pub name: TaskName,
    pub description: DescriptionChange,
}

pub struct UpdateTask<R> {
    repository: R,
}

impl<R: TaskRepository> UpdateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        id: TaskId,
        command: UpdateTaskCommand,
    ) -> Result<Option<Task>, TaskRepositoryError> {
        self.repository
            .update(owner_id, id, &command.name, &command.description)
            .await
    }
}
