use sqlx::SqlitePool;

use crate::features::list::{
    app::usecases::{
        create_list::CreateList, delete_list::DeleteList, get_list::GetList, list_lists::ListLists,
        update_list::UpdateList,
    },
    infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
};

pub struct ListServices {
    pub create: CreateList<SqliteListRepository>,
    pub get: GetList<SqliteListRepository>,
    pub list: ListLists<SqliteListRepository>,
    pub update: UpdateList<SqliteListRepository>,
    pub delete: DeleteList<SqliteListRepository>,
}

impl ListServices {
    pub fn new(pool: SqlitePool) -> Self {
        let repository = || SqliteListRepository::new(pool.clone());

        Self {
            create: CreateList::new(repository()),
            get: GetList::new(repository()),
            list: ListLists::new(repository()),
            update: UpdateList::new(repository()),
            delete: DeleteList::new(repository()),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::{
        features::{
            list::{domain::list_name::ListName, infra::services::*},
            user::domain::user_id::test_user_id,
        },
        infra::database::sqlite::test_support::owned_test_database,
    };

    #[tokio::test]
    async fn creates_and_persists_a_list_through_services() {
        let database = owned_test_database().await;
        let services = ListServices::new(database.clone());
        let list = services
            .create
            .execute(
                test_user_id(),
                ListName::try_from("Compras".to_owned()).unwrap(),
            )
            .await
            .unwrap();
        let saved_name: String = sqlx::query_scalar("SELECT name FROM lists WHERE id = ?1")
            .bind(list.id.to_string())
            .fetch_one(&database)
            .await
            .unwrap();
        assert_eq!(saved_name, "Compras");
    }
}
