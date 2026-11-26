use toasty::sql;

use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::turso::{
            tests::support::test_database, turso_list_repository::TursoListRepository,
        },
    },
    features::user::domain::user_id::{TEST_USER_ID, test_user_id},
};

#[tokio::test]
async fn finds_saved_lists() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);

    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(test_user_id(), &list)
        .await
        .expect("a lista deveria ser salva");

    let lists = repository
        .find_all(test_user_id(), Default::default())
        .await
        .expect("a listagem deveria funcionar");
    assert_eq!(lists.len(), 1);
    assert_eq!(lists[0].id, list.id);
    assert_eq!(lists[0].name, list.name);
}

#[tokio::test]
async fn rejects_invalid_data_from_database() {
    let database = test_database().await;
    let mut connection = database
        .connection()
        .await
        .expect("a conexão deveria abrir");
    sql::statement("INSERT INTO lists (id, name, owner_id) VALUES (?1, ?2, ?3)")
        .bind("invalid-uuid")
        .bind("Compras")
        .bind(TEST_USER_ID)
        .exec(&mut connection)
        .await
        .expect("o registro inválido deveria ser inserido para o teste");
    let repository = TursoListRepository::new(database);

    let error = repository
        .find_all(test_user_id(), Default::default())
        .await
        .expect_err("o UUID inválido armazenado deveria impedir a reconstrução da lista");
    assert!(matches!(&error, ListRepositoryError::Persistence(_)));
    let source = std::error::Error::source(&error)
        .expect("o erro de persistência deveria preservar sua causa");
    assert!(source.downcast_ref::<uuid::Error>().is_some());
}

#[tokio::test]
async fn finds_list_by_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(test_user_id(), &list)
        .await
        .expect("a lista deveria ser salva");

    let found = repository
        .find_by_id(test_user_id(), list.id)
        .await
        .expect("a busca por ID deveria funcionar")
        .expect("a lista salva deveria existir");
    assert_eq!(found.id, list.id);
    assert_eq!(found.name, list.name);
}

#[tokio::test]
async fn returns_empty_when_no_lists_exist() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
    assert!(
        repository
            .find_all(test_user_id(), Default::default())
            .await
            .expect("a listagem vazia deveria funcionar")
            .is_empty()
    );
}

#[tokio::test]
async fn returns_none_for_missing_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
    assert!(
        repository
            .find_by_id(test_user_id(), ListId::new())
            .await
            .expect("a busca por ID inexistente deveria funcionar")
            .is_none()
    );
}
