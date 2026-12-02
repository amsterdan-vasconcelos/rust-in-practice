use std::sync::{Arc, Mutex};

use crate::{
    features::user::domain::user_id::UserId,
    features::{
        list::domain::list_id::ListId,
        task::{
            app::{
                interfaces::task_repository::{
                    DeleteTaskOutcome, DescriptionChange, SaveTaskOutcome, TaskRepository,
                    TaskRepositoryError,
                },
                usecases::create_task::CreateTaskCommand,
            },
            domain::{
                task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
            },
        },
    },
    shared::pagination::Pagination,
};

#[derive(Clone)]
pub struct InMemoryTaskRepository {
    list_id: ListId,
    pub tasks: Arc<Mutex<Vec<Task>>>,
    pub unavailable: bool,
}

impl InMemoryTaskRepository {
    pub fn new(list_id: ListId) -> Self {
        Self {
            list_id,
            tasks: Arc::new(Mutex::new(Vec::new())),
            unavailable: false,
        }
    }
}

impl TaskRepository for InMemoryTaskRepository {
    async fn save(&self, _: UserId, task: &Task) -> Result<SaveTaskOutcome, TaskRepositoryError> {
        if self.unavailable {
            return Err(persistence_error());
        }
        if task.list_id != self.list_id {
            return Ok(SaveTaskOutcome::ListNotFound);
        }
        self.tasks.lock().unwrap().push(task.clone());
        Ok(SaveTaskOutcome::Created)
    }

    async fn find_by_list(
        &self,
        _: UserId,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
        if self.unavailable {
            return Err(persistence_error());
        }
        if list_id != self.list_id {
            return Ok(None);
        }
        let mut tasks = self.tasks.lock().unwrap().clone();
        tasks.sort_by_key(|task| (task.name.as_str().to_owned(), task.id.to_string()));
        Ok(Some(
            tasks
                .into_iter()
                .skip(pagination.offset() as usize)
                .take(pagination.fetch_limit() as usize)
                .collect(),
        ))
    }

    async fn update(
        &self,
        _: UserId,
        id: TaskId,
        name: &TaskName,
        description: &DescriptionChange,
    ) -> Result<Option<Task>, TaskRepositoryError> {
        if self.unavailable {
            return Err(persistence_error());
        }
        let mut tasks = self.tasks.lock().unwrap();
        let Some(task) = tasks.iter_mut().find(|task| task.id == id) else {
            return Ok(None);
        };
        task.name = name.clone();
        match description {
            DescriptionChange::Keep => {}
            DescriptionChange::Clear => task.description = None,
            DescriptionChange::Set(value) => task.description = Some(value.clone()),
        }
        Ok(Some(task.clone()))
    }

    async fn delete(
        &self,
        _: UserId,
        id: TaskId,
    ) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
        if self.unavailable {
            return Err(persistence_error());
        }
        let mut tasks = self.tasks.lock().unwrap();
        let before = tasks.len();
        tasks.retain(|task| task.id != id);
        Ok(if tasks.len() != before {
            DeleteTaskOutcome::Deleted
        } else {
            DeleteTaskOutcome::NotFound
        })
    }
}

pub fn command(list_id: ListId, name: &str) -> CreateTaskCommand {
    CreateTaskCommand {
        list_id,
        name: TaskName::try_from(name.to_owned()).unwrap(),
        description: Some(TaskDescription::try_from("Descrição".to_owned()).unwrap()),
    }
}

pub fn task(list_id: ListId, name: &str) -> Task {
    let command = command(list_id, name);
    Task {
        id: TaskId::new(),
        list_id,
        name: command.name,
        description: command.description,
    }
}

fn persistence_error() -> TaskRepositoryError {
    TaskRepositoryError::Persistence(Box::new(std::io::Error::other("falha simulada")))
}

pub fn assert_persistence_source(error: &TaskRepositoryError) {
    assert!(matches!(error, TaskRepositoryError::Persistence(_)));
    let source = std::error::Error::source(error).expect("a causa deveria ser preservada");
    let source = source
        .downcast_ref::<std::io::Error>()
        .expect("a causa original deveria manter seu tipo");
    assert_eq!(source.to_string(), "falha simulada");
}
