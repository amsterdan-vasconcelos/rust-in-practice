use crate::{
    features::list::{
        app::usecases::{
            create_list::CreateList,
            tests::{
                failing_repository::{FailingListRepository, assert_persistence_source},
                support::InMemoryListRepository,
            },
        },
        domain::list_name::ListName,
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn creates_a_list_with_a_valid_name() {
    let repository = InMemoryListRepository::default();
    let usecase = CreateList::new(repository.clone());

    let list = usecase
        .execute(
            test_user_id(),
            ListName::try_from("  Compras  ".to_string())
                .expect("o nome de teste deveria ser válido"),
        )
        .await
        .expect("a criação da lista deveria funcionar");

    assert_eq!(list.name.as_str(), "Compras");

    let saved_lists = repository
        .lists
        .lock()
        .expect("a trava do repositório de teste deveria estar disponível");

    assert_eq!(saved_lists.len(), 1);
    assert_eq!(saved_lists[0].id, list.id);
    assert_eq!(saved_lists[0].name, list.name);
}

#[tokio::test]
async fn propagates_repository_failure_with_original_source() {
    let error = CreateList::new(FailingListRepository)
        .execute(
            test_user_id(),
            ListName::try_from("Escola".to_string()).unwrap(),
        )
        .await
        .unwrap_err();
    assert_persistence_source(&error);
}
