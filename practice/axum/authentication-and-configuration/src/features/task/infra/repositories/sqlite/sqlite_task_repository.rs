use sqlx::SqlitePool;

use crate::{
    features::user::domain::user_id::UserId,
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::{
                DeleteTaskOutcome, SaveTaskOutcome, TaskRepository, TaskRepositoryError,
            },
            domain::{
                task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
            },
            infra::repositories::sqlite::{
                delete_task::delete_task, find_tasks_by_list::find_tasks_by_list,
                save_task::save_task, update_task::update_task,
            },
        },
    },
    shared::pagination::Pagination,
};

pub struct SqliteTaskRepository {
    pool: SqlitePool,
}

impl SqliteTaskRepository {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

impl TaskRepository for SqliteTaskRepository {
    async fn save(
        &self,
        owner_id: UserId,
        task: &Task,
    ) -> Result<SaveTaskOutcome, TaskRepositoryError> {
        save_task(&self.pool, owner_id, task).await
    }

    async fn find_by_list(
        &self,
        owner_id: UserId,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
        find_tasks_by_list(&self.pool, owner_id, list_id, pagination).await
    }

    async fn update(
        &self,
        owner_id: UserId,
        id: TaskId,
        name: &TaskName,
        description: Option<&TaskDescription>,
    ) -> Result<Option<Task>, TaskRepositoryError> {
        update_task(&self.pool, owner_id, id, name, description).await
    }

    async fn delete(
        &self,
        owner_id: UserId,
        id: TaskId,
    ) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
        delete_task(&self.pool, owner_id, id).await
    }
}
