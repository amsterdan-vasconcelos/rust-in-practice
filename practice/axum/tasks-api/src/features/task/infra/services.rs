use toasty::Db;

use crate::features::task::{
    app::usecases::{
        create_task::CreateTask, delete_task::DeleteTask, list_tasks::ListTasks,
        update_task::UpdateTask,
    },
    infra::repositories::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
    pub list: ListTasks<TursoTaskRepository>,
    pub update: UpdateTask<TursoTaskRepository>,
    pub delete: DeleteTask<TursoTaskRepository>,
}

impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);

        Self {
            create: CreateTask::new(repository.clone()),
            list: ListTasks::new(repository.clone()),
            update: UpdateTask::new(repository.clone()),
            delete: DeleteTask::new(repository),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::infra::database::turso::connection::open_database;

    use crate::features::task::infra::services::*;

    #[tokio::test]
    async fn creates_and_persists_task_through_services() {
        let database = open_database(":memory:")
            .await
            .expect("o banco deveria abrir");

        let services = TaskServices::new(database.clone());

        let task = services
            .create
            .execute(
                "  Estudar Rust  ".to_string(),
                Some("Ler sobre ownership".to_string()),
            )
            .await
            .expect("a tarefa deveria ser criada");

        assert_eq!(task.name, "Estudar Rust");

        let mut database = database;
        let rows = toasty::sql::query("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(task.id.as_str())
            .exec(&mut database)
            .await
            .expect("a consulta deveria funcionar");

        assert_eq!(rows.len(), 1);
        let fields = rows[0].as_record_unwrap();
        assert_eq!(fields[0], toasty::stmt::Value::from(task.name));
        assert_eq!(fields[1], toasty::stmt::Value::from(task.description));
    }
}
