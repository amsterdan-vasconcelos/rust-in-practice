use crate::{
    features::user::domain::user_id::UserId,
    features::{
        list::domain::list_id::ListId,
        task::domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
    },
    shared::pagination::Pagination,
};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum TaskRepositoryError {
    #[error("o repositório de tarefas está temporariamente ocupado")]
    Busy(#[source] Box<dyn std::error::Error + Send + Sync>),

    #[error("uma restrição de persistência foi violada")]
    ConstraintViolation(#[source] Box<dyn std::error::Error + Send + Sync>),

    #[error("não foi possível acessar o repositório de tarefas")]
    Persistence(#[source] Box<dyn std::error::Error + Send + Sync>),
}

#[derive(Debug, PartialEq, Eq)]
pub enum SaveTaskOutcome {
    Created,
    ListNotFound,
}

#[derive(Debug, PartialEq, Eq)]
pub enum DeleteTaskOutcome {
    Deleted,
    NotFound,
}

pub enum DescriptionChange {
    Keep,
    Clear,
    Set(TaskDescription),
}

pub trait TaskRepository {
    /// Salva a tarefa somente se a lista pertencer ao usuário no momento da gravação.
    async fn save(
        &self,
        owner_id: UserId,
        task: &Task,
    ) -> Result<SaveTaskOutcome, TaskRepositoryError>;

    /// Consulta lista e tarefas no mesmo snapshot. None indica lista inexistente ou de outro usuário.
    /// Retorna até limit + 1 tarefas; uma página vazia de lista existente é Some(vec![]).
    async fn find_by_list(
        &self,
        owner_id: UserId,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Option<Vec<Task>>, TaskRepositoryError>;

    async fn update(
        &self,
        owner_id: UserId,
        id: TaskId,
        name: &TaskName,
        description: &DescriptionChange,
    ) -> Result<Option<Task>, TaskRepositoryError>;

    async fn delete(
        &self,
        owner_id: UserId,
        id: TaskId,
    ) -> Result<DeleteTaskOutcome, TaskRepositoryError>;
}
