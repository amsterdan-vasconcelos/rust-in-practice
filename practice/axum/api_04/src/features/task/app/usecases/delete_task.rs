use crate::{
    features::task::{
        app::interfaces::task_repository::{
            DeleteTaskOutcome, TaskRepository, TaskRepositoryError,
        },
        domain::task_id::TaskId,
    },
    features::user::domain::user_id::UserId,
};

pub struct DeleteTask<R> {
    repository: R,
}

impl<R: TaskRepository> DeleteTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        id: TaskId,
    ) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
        self.repository.delete(owner_id, id).await
    }
}
