use toasty::Db;

use crate::features::list::app::usecases::{
    create_list::CreateList, delete_list::DeleteList, get_list::GetList, list_lists::ListLists,
    update_list::UpdateList,
};

use crate::features::list::infra::repositories::turso::turso_list_repository::TursoListRepository;

pub struct ListServices {
    pub create: CreateList<TursoListRepository>,
    pub get: GetList<TursoListRepository>,
    pub list: ListLists<TursoListRepository>,
    pub update: UpdateList<TursoListRepository>,
    pub delete: DeleteList<TursoListRepository>,
}

impl ListServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoListRepository::new(database);

        Self {
            create: CreateList::new(repository.clone()),
            get: GetList::new(repository.clone()),
            list: ListLists::new(repository.clone()),
            update: UpdateList::new(repository.clone()),
            delete: DeleteList::new(repository),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::features::list::infra::services::*;
    use crate::{
        features::list::domain::list_name::ListName,
        infra::database::turso::connection::open_database,
    };
    use toasty::sql;
    #[tokio::test]
    async fn creates_and_persists_a_list_through_services() {
        let database = open_database(":memory:").await.unwrap();
        let mut connection = crate::infra::database::turso::connection::connect(&database)
            .await
            .unwrap();
        let services = ListServices::new(database);
        let list = services
            .create
            .execute(ListName::try_from("Compras".to_owned()).unwrap())
            .await
            .unwrap();
        let rows = sql::query("SELECT name FROM lists WHERE id = ?1")
            .bind(list.id.to_string())
            .exec(&mut connection)
            .await
            .unwrap();
        assert_eq!(rows[0].as_record_unwrap()[0].as_str().unwrap(), "Compras");
    }
}
