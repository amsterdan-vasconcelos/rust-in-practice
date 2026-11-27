use crate::features::task::app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository};

pub struct DeleteTask<R> {
    repository: R,
}

impl<R: TaskRepository> DeleteTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: String) -> Result<DeleteTaskOutcome, String> {
        self.repository.delete(&id).await
    }
}

#[cfg(test)]
mod tests {
    use crate::features::task::{
        app::usecases::test_repository::InMemoryTaskRepository, domain::task::Task,
    };

    use crate::features::task::app::usecases::delete_task::*;

    async fn prepared_usecase() -> DeleteTask<InMemoryTaskRepository> {
        let repository = InMemoryTaskRepository::default();

        for id in ["1", "2"] {
            let task = Task::new(id.to_string(), "Estudar".to_string(), None).unwrap();

            repository.save(&task).await.unwrap();
        }

        DeleteTask::new(repository)
    }

    #[tokio::test]
    async fn deletes_only_requested_task() {
        let usecase = prepared_usecase().await;

        assert_eq!(
            usecase.execute("1".to_string()).await.unwrap(),
            DeleteTaskOutcome::Deleted
        );

        let tasks = usecase.repository.find_all().await.unwrap();

        assert_eq!(tasks.len(), 1);
        assert_eq!(tasks[0].id, "2");

        assert_eq!(
            usecase.execute("1".to_string()).await.unwrap(),
            DeleteTaskOutcome::NotFound
        );
    }

    #[tokio::test]
    async fn missing_task_returns_not_found_without_changing_others() {
        let usecase = prepared_usecase().await;

        assert_eq!(
            usecase.execute("missing".to_string()).await.unwrap(),
            DeleteTaskOutcome::NotFound
        );

        assert_eq!(usecase.repository.find_all().await.unwrap().len(), 2);
    }

    #[tokio::test]
    async fn returns_repository_failure() {
        let repository = InMemoryTaskRepository {
            fail_on_delete: true,
            ..Default::default()
        };

        let result = DeleteTask::new(repository).execute("1".to_string()).await;

        assert_eq!(result.unwrap_err(), "falha simulada ao excluir a tarefa");
    }
}
