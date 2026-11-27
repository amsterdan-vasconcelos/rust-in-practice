use toasty::Db;

use crate::features::list::{
    app::usecases::{
        create_list::CreateList, delete_list::DeleteList, get_list::GetList, list_lists::ListLists,
        update_list::UpdateList,
    },
    infra::repositories::turso::turso_list_repository::TursoListRepository,
};

pub struct ListServices {
    pub create: CreateList<TursoListRepository>,
    pub get: GetList<TursoListRepository>,
    pub list: ListLists<TursoListRepository>,
    pub update: UpdateList<TursoListRepository>,
    pub delete: DeleteList<TursoListRepository>,
}

impl ListServices {
    pub fn new(pool: Db) -> Self {
        let repository = || TursoListRepository::new(pool.clone());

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
    use crate::features::list::infra::services::*;
    use crate::{
        features::{list::domain::list_name::ListName, user::domain::user_id::test_user_id},
        infra::database::turso::test_support::owned_test_database,
    };
    use toasty::sql;
    #[tokio::test]
    async fn creates_and_persists_a_list_through_services() {
        let database = owned_test_database().await;
        let mut connection = database.connection().await.unwrap();
        let services = ListServices::new(database);
        let list = services
            .create
            .execute(
                test_user_id(),
                ListName::try_from("Compras".to_owned()).unwrap(),
            )
            .await
            .unwrap();
        let rows = sql::query("SELECT name FROM lists WHERE id = ?1")
            .bind(list.id.to_string())
            .exec(&mut connection)
            .await
            .unwrap();
        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0].as_record().unwrap()[0].as_str(), Some("Compras"));
    }
}
