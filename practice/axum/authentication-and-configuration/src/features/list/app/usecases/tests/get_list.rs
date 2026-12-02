use crate::{
    features::list::{
        app::{
            interfaces::list_repository::ListRepository,
            usecases::{
                get_list::GetList,
                tests::{
                    failing_repository::{FailingListRepository, assert_persistence_source},
                    support::InMemoryListRepository,
                },
            },
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn returns_existing_list() {
    let repository = InMemoryListRepository::default();
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(test_user_id(), &list)
        .await
        .expect("a preparação deveria salvar a lista");
    let usecase = GetList::new(repository);
    let found = usecase
        .execute(test_user_id(), list.id)
        .await
        .expect("a busca deveria funcionar")
        .expect("a lista salva deveria existir");
    assert_eq!(found.id, list.id);
    assert_eq!(found.name, list.name);
}

#[tokio::test]
async fn returns_none_for_missing_id() {
    let usecase = GetList::new(InMemoryListRepository::default());
    assert!(
        usecase
            .execute(test_user_id(), ListId::new())
            .await
            .expect("a busca por ID inexistente deveria funcionar")
            .is_none()
    );
}

#[tokio::test]
async fn propagates_repository_failure_with_original_source() {
    let error = GetList::new(FailingListRepository)
        .execute(test_user_id(), ListId::new())
        .await
        .unwrap_err();
    assert_persistence_source(&error);
}
