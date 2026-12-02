use crate::{
    features::list::{
        app::{
            interfaces::list_repository::ListRepository,
            usecases::{
                tests::{
                    failing_repository::{FailingListRepository, assert_persistence_source},
                    support::InMemoryListRepository,
                },
                update_list::UpdateList,
            },
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn updates_existing_list_name() {
    let repository = InMemoryListRepository::default();
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string()).expect("o nome inicial deveria ser válido"),
    };
    repository
        .save(test_user_id(), &list)
        .await
        .expect("a preparação deveria salvar a lista");
    let usecase = UpdateList::new(repository.clone());
    let updated = usecase
        .execute(
            test_user_id(),
            list.id,
            ListName::try_from("  Escola  ".to_string()).expect("o novo nome deveria ser válido"),
        )
        .await
        .expect("a atualização deveria funcionar")
        .expect("a lista a atualizar deveria existir");
    assert_eq!(updated.name.as_str(), "Escola");
    let saved = repository
        .find_by_id(test_user_id(), list.id)
        .await
        .expect("a consulta da lista atualizada deveria funcionar")
        .expect("a lista atualizada deveria existir");
    assert_eq!(saved.name, updated.name);
}

#[tokio::test]
async fn returns_none_for_missing_id() {
    let usecase = UpdateList::new(InMemoryListRepository::default());
    let name =
        ListName::try_from("Escola".to_string()).expect("o nome de teste deveria ser válido");
    assert!(
        usecase
            .execute(test_user_id(), ListId::new(), name)
            .await
            .expect("a atualização de ID inexistente deveria retornar sem erro")
            .is_none()
    );
}

#[tokio::test]
async fn propagates_repository_failure_with_original_source() {
    let error = UpdateList::new(FailingListRepository)
        .execute(
            test_user_id(),
            ListId::new(),
            ListName::try_from("Escola".to_string()).unwrap(),
        )
        .await
        .unwrap_err();
    assert_persistence_source(&error);
}
