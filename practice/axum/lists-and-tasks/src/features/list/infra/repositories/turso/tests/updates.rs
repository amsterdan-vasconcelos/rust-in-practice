use toasty::sql;

use crate::features::list::infra::repositories::turso::tests::support::test_database;
use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, UpdateListOutcome},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::turso_list_repository::TursoListRepository,
};
#[tokio::test]
async fn updates_list_name() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let repository = TursoListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string()).expect("o nome inicial deveria ser válido"),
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

    let name = ListName::try_from("Escola".to_string()).expect("o novo nome deveria ser válido");
    assert_eq!(
        repository
            .update_name(list.id, &name)
            .await
            .expect("a atualização deveria funcionar"),
        UpdateListOutcome::Updated
    );
    let rows = sql::query("SELECT name FROM lists WHERE id = ?1")
        .bind(list.id.to_string())
        .exec(&mut connection)
        .await
        .expect("a consulta do nome atualizado deveria funcionar");
    let row = rows
        .first()
        .expect("a lista atualizada deveria existir")
        .as_record_unwrap();
    let name = row[0]
        .as_str()
        .expect("a coluna de nome deveria conter texto");
    assert_eq!(name, "Escola");
    let all = repository.find_all(Default::default()).await.unwrap();
    assert_eq!(all.len(), 2);
    let preserved = all.iter().find(|item| item.id == other.id).unwrap();
    assert_eq!(preserved.name, other.name);
}

#[tokio::test]
async fn update_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
    let name =
        ListName::try_from("Escola".to_string()).expect("o nome de teste deveria ser válido");
    assert_eq!(
        repository
            .update_name(ListId::new(), &name)
            .await
            .expect("a atualização por ID inexistente deveria retornar sem erro"),
        UpdateListOutcome::NotFound
    );
}
