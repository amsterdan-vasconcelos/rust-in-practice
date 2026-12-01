use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::sqlite::{
            sqlite_list_repository::SqliteListRepository, tests::support::test_database,
        },
    },
    features::user::domain::user_id::test_user_id,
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
        .save(test_user_id(), &list)
        .await
        .expect("a lista deveria ser salva");

    let rows = sqlx::query("SELECT id, name FROM lists")
        .fetch_all(&database)
        .await
        .expect("a consulta SQL deveria funcionar");

    assert_eq!(rows.len(), 1);
    let row = &rows[0];
    assert_eq!(sqlx::Row::get::<&str, _>(row, 0), list.id.to_string());
    assert_eq!(sqlx::Row::get::<&str, _>(row, 1), "Compras");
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
        .save(test_user_id(), &list)
        .await
        .expect("a primeira gravação deveria funcionar");
    let result = repository.save(test_user_id(), &list).await;

    assert!(matches!(
        result,
        Err(ListRepositoryError::ConstraintViolation(_))
    ));
}
