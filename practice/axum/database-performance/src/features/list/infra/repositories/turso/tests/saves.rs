use toasty::sql;

use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::turso::{
            tests::support::test_database, turso_list_repository::TursoListRepository,
        },
    },
    features::user::domain::user_id::test_user_id,
};

#[tokio::test]
async fn saves_a_list_in_turso() {
    let database = test_database().await;
    let mut connection = database
        .connection()
        .await
        .expect("a conexão deveria abrir");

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

    let rows = sql::query("SELECT id, name FROM lists")
        .exec(&mut connection)
        .await
        .expect("a consulta SQL deveria funcionar");

    assert_eq!(rows.len(), 1);
    let row = rows[0].as_record().unwrap();
    assert_eq!(row[0].as_str().unwrap(), list.id.to_string());
    assert_eq!(row[1].as_str().unwrap(), "Compras");
}

#[tokio::test]
async fn rejects_a_duplicate_list_id() {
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
        .expect("a primeira gravação deveria funcionar");
    let result = repository.save(test_user_id(), &list).await;

    assert!(matches!(
        result,
        Err(ListRepositoryError::ConstraintViolation(_))
    ));
}
