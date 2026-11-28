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
    use crate::{
        features::{
            list::{domain::list_name::ListName, infra::services::ListServices},
            task::{
                app::usecases::create_task::CreateTaskCommand, domain::task_name::TaskName,
                infra::services::*,
            },
        },
        infra::database::turso::connection::open_database,
    };

    #[tokio::test]
    async fn create_and_list_services_share_the_same_database() {
        let database = open_database(":memory:").await.unwrap();
        let lists = ListServices::new(database.clone());
        let list = lists
            .create
            .execute(ListName::try_from("Escola".to_string()).unwrap())
            .await
            .unwrap();
        let services = TaskServices::new(database);
        let created = services
            .create
            .execute(CreateTaskCommand {
                list_id: list.id,
                name: TaskName::try_from("Estudar".to_string()).unwrap(),
                description: None,
            })
            .await
            .unwrap();
        let page = services
            .list
            .execute(list.id, Default::default())
            .await
            .unwrap();
        assert_eq!(page.items.len(), 1);
        assert_eq!(page.items[0].id, created.id);
        assert_eq!(page.items[0].list_id, list.id);
        assert_eq!(page.items[0].name, created.name);
        assert_eq!(page.items[0].description, created.description);
        assert!(!page.has_more);
    }
}
