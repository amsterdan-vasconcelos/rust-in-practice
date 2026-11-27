use toasty::sql;

use crate::features::list::infra::repositories::turso::tests::support::test_database;
use crate::{
    features::list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::turso::turso_list_repository::TursoListRepository,
    },
    features::user::domain::user_id::test_user_id,
};

#[tokio::test]
async fn deletes_existing_list() {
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

    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Outra lista".to_string()).unwrap(),
    };
    repository.save(test_user_id(), &other).await.unwrap();

    assert_eq!(
        repository
            .delete(test_user_id(), list.id)
            .await
            .expect("a exclusão deveria funcionar"),
        DeleteListOutcome::Deleted
    );

    let rows = sql::query("SELECT id FROM lists")
        .exec(&mut connection)
        .await
        .expect("a consulta após exclusão deveria funcionar");
    assert_eq!(rows.len(), 1);
    let remaining = rows[0]
        .as_record()
        .expect("o resultado deveria ser uma linha");
    assert_eq!(remaining[0].as_str().unwrap(), other.id.to_string());
    assert_eq!(
        repository.delete(test_user_id(), list.id).await.unwrap(),
        DeleteListOutcome::NotFound
    );
}

#[tokio::test]
async fn delete_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
    assert_eq!(
        repository
            .delete(test_user_id(), ListId::new())
            .await
            .expect("a exclusão por ID inexistente deveria retornar sem erro"),
        DeleteListOutcome::NotFound
    );
}
