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
    pub fn new(pool: Db) -> Self {
        let repository = || TursoTaskRepository::new(pool.clone());

        Self {
            create: CreateTask::new(repository()),
            list: ListTasks::new(repository()),
            update: UpdateTask::new(repository()),
            delete: DeleteTask::new(repository()),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::features::task::infra::services::*;
    use crate::{
        features::{
            list::{domain::list_name::ListName, infra::services::ListServices},
            task::{app::usecases::create_task::CreateTaskCommand, domain::task_name::TaskName},
            user::domain::user_id::test_user_id,
        },
        infra::database::turso::test_support::owned_test_database,
    };

    #[tokio::test]
    async fn create_and_list_services_share_the_same_database() {
        let database = owned_test_database().await;
        let lists = ListServices::new(database.clone());
        let list = lists
            .create
            .execute(
                test_user_id(),
                ListName::try_from("Escola".to_string()).unwrap(),
            )
            .await
            .unwrap();
        let services = TaskServices::new(database);
        let created = services
            .create
            .execute(
                test_user_id(),
                CreateTaskCommand {
                    list_id: list.id,
                    name: TaskName::try_from("Estudar".to_string()).unwrap(),
                    description: None,
                },
            )
            .await
            .unwrap();
        let page = services
            .list
            .execute(test_user_id(), list.id, Default::default())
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
