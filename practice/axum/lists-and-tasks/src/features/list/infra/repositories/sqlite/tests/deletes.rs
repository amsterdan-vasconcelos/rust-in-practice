use crate::features::list::{
    app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::sqlite::{
        sqlite_list_repository::SqliteListRepository, tests::support::test_database,
    },
};
#[tokio::test]
async fn deletes_existing_list() {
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

    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Outra lista".to_string()).unwrap(),
    };
    repository.save(&other).await.unwrap();

    assert_eq!(
        repository
            .delete(list.id)
            .await
            .expect("a exclusão deveria funcionar"),
        DeleteListOutcome::Deleted
    );

    let rows: Vec<String> = sqlx::query_scalar("SELECT id FROM lists")
        .fetch_all(&database)
        .await
        .expect("a consulta após exclusão deveria funcionar");
    assert_eq!(rows, vec![other.id.to_string()]);
    assert_eq!(
        repository.delete(list.id).await.unwrap(),
        DeleteListOutcome::NotFound
    );
}

#[tokio::test]
async fn delete_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    assert_eq!(
        repository
            .delete(ListId::new())
            .await
            .expect("a exclusão por ID inexistente deveria retornar sem erro"),
        DeleteListOutcome::NotFound
    );
}
