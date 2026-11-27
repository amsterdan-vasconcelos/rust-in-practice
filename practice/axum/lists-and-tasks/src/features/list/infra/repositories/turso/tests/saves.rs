use toasty::sql;

use crate::features::list::infra::repositories::turso::tests::support::test_database;
use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::turso_list_repository::TursoListRepository,
};
#[tokio::test]
async fn saves_a_list_in_turso() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");

    let repository = TursoListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let rows = sql::query("SELECT id, name FROM lists")
        .exec(&mut connection)
        .await
        .expect("a consulta SQL deveria funcionar");

    let row = rows
        .first()
        .expect("a lista salva deveria existir")
        .as_record_unwrap();
    let saved_id = row[0]
        .as_str()
        .expect("a coluna de ID deveria conter texto");
    let saved_name = row[1]
        .as_str()
        .expect("a coluna de nome deveria conter texto");

    assert_eq!(saved_id, list.id.to_string());
    assert_eq!(saved_name, "Compras");
    assert_eq!(rows.len(), 1);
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
        .save(&list)
        .await
        .expect("a primeira gravação deveria funcionar");
    let result = repository.save(&list).await;

    assert!(matches!(
        result,
        Err(ListRepositoryError::ConstraintViolation)
    ));
}
