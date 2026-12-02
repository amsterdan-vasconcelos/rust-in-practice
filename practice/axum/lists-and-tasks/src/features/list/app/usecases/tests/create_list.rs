use crate::features::list::{
    app::{
        interfaces::list_repository::ListRepositoryError,
        usecases::{
            create_list::CreateList,
            tests::support::{FailingListRepository, InMemoryListRepository},
        },
    },
    domain::list_name::ListName,
};

#[tokio::test]
async fn creates_a_list_with_a_valid_name() {
    let repository = InMemoryListRepository::default();
    let usecase = CreateList::new(repository.clone());

    let list = usecase
        .execute(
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
async fn propagates_repository_failure() {
    let usecase = CreateList::new(FailingListRepository);

    let result = usecase
        .execute(
            ListName::try_from("Compras".to_string()).expect("o nome de teste deveria ser válido"),
        )
        .await;

    assert!(matches!(result, Err(ListRepositoryError::Persistence)));
}
