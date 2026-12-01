use crate::features::{
    list::{
        app::interfaces::list_repository::{ListRepository, UpdateListOutcome},
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::sqlite::{
            sqlite_list_repository::SqliteListRepository, tests::support::test_database,
        },
    },
    user::domain::user_id::test_user_id,
};

#[tokio::test]
async fn updates_list_name() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database.clone());
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string()).expect("o nome inicial deveria ser válido"),
    };
    repository
        .save(test_user_id(), &list)
        .await
        .expect("a lista deveria ser salva");

    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Outra lista".to_string()).unwrap(),
    };
    repository.save(test_user_id(), &other).await.unwrap();

    let name = ListName::try_from("Escola".to_string()).expect("o novo nome deveria ser válido");
    assert_eq!(
        repository
            .update_name(test_user_id(), list.id, &name)
            .await
            .expect("a atualização deveria funcionar"),
        UpdateListOutcome::Updated
    );
    let rows = sqlx::query("SELECT name FROM lists WHERE id = ?1")
        .bind(list.id.to_string())
        .fetch_all(&database)
        .await
        .expect("a consulta do nome atualizado deveria funcionar");
    assert_eq!(rows.len(), 1);
    let row = &rows[0];
    assert_eq!(sqlx::Row::get::<Option<&str>, _>(row, 0), Some("Escola"));
    let all = repository
        .find_all(test_user_id(), Default::default())
        .await
        .unwrap();
    assert_eq!(all.len(), 2);
    let preserved = all.iter().find(|item| item.id == other.id).unwrap();
    assert_eq!(preserved.name, other.name);
}

#[tokio::test]
async fn update_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    let name =
        ListName::try_from("Escola".to_string()).expect("o nome de teste deveria ser válido");
    assert_eq!(
        repository
            .update_name(test_user_id(), ListId::new(), &name)
            .await
            .expect("a atualização por ID inexistente deveria retornar sem erro"),
        UpdateListOutcome::NotFound
    );
}
