use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::sqlite::{
        sqlite_list_repository::SqliteListRepository, tests::support::test_database,
    },
};
#[tokio::test]
async fn saves_a_list_in_sqlite() {
    let database = test_database().await;

    let repository = SqliteListRepository::new(database.clone());
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let rows: Vec<(String, String)> = sqlx::query_as("SELECT id, name FROM lists")
        .fetch_all(&database)
        .await
        .expect("a consulta SQL deveria funcionar");

    assert_eq!(rows, vec![(list.id.to_string(), "Compras".to_owned())]);
}

#[tokio::test]
async fn rejects_a_duplicate_list_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };

    repository
        .save(&list)
        .await
        .expect("a primeira gravação deveria funcionar");
    let result = repository.save(&list).await;

    assert!(matches!(
        result,
        Err(ListRepositoryError::ConstraintViolation)
    ));
}
