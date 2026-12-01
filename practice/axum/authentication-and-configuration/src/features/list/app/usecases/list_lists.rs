use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::list::List,
    },
    features::user::domain::user_id::UserId,
    shared::pagination::{Page, Pagination},
};

pub struct ListLists<R> {
    repository: R,
}

impl<R: ListRepository> ListLists<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        pagination: Pagination,
    ) -> Result<Page<List>, ListRepositoryError> {
        Ok(Page::from_fetched(
            self.repository.find_all(owner_id, pagination).await?,
            pagination,
        ))
    }
}

#[cfg(test)]
mod tests {
    use crate::{
        features::list::{
            app::usecases::{
                list_lists::*,
                test_repository::{
                    FailingListRepository, InMemoryListRepository, assert_persistence_source,
                },
            },
            domain::{list_id::ListId, list_name::ListName},
        },
        shared::test_support::test_user_id,
    };

    #[tokio::test]
    async fn returns_saved_lists() {
        let repository = InMemoryListRepository::default();
        let usecase = ListLists::new(repository);
        let list = List {
            id: ListId::new(),
            name: ListName::try_from("Escola".to_string())
                .expect("o nome de teste deveria ser válido"),
        };
        usecase
            .repository
            .save(test_user_id(), &list)
            .await
            .expect("a preparação deveria salvar a lista");
        let lists = usecase
            .execute(test_user_id(), Default::default())
            .await
            .expect("a listagem deveria funcionar");
        assert_eq!(lists.items.len(), 1);
        assert_eq!(lists.items[0].id, list.id);
    }
    #[tokio::test]
    async fn returns_empty_when_no_lists_exist() {
        let usecase = ListLists::new(InMemoryListRepository::default());
        assert!(
            usecase
                .execute(test_user_id(), Default::default())
                .await
                .expect("a consulta do repositório vazio deveria funcionar")
                .items
                .is_empty()
        );
    }
    #[tokio::test]
    async fn propagates_repository_failure_with_original_source() {
        let error = ListLists::new(FailingListRepository)
            .execute(test_user_id(), Pagination::default())
            .await
            .unwrap_err();
        assert_persistence_source(&error);
    }

    #[tokio::test]
    async fn applies_offset_and_detects_next_page() {
        let repository = InMemoryListRepository::default();
        let mut ids = Vec::new();
        for name in ["A", "B", "C"] {
            let list = List {
                id: ListId::new(),
                name: ListName::try_from(name.to_string()).unwrap(),
            };
            repository.save(test_user_id(), &list).await.unwrap();
            ids.push(list.id);
        }
        let page = ListLists::new(repository)
            .execute(test_user_id(), Pagination::new(1, 1).unwrap())
            .await
            .unwrap();
        assert_eq!(page.items.len(), 1);
        assert_eq!(page.items[0].id, ids[1]);
        assert!(page.has_more);
        assert_eq!(page.pagination.limit(), 1);
        assert_eq!(page.pagination.offset(), 1);
    }
}
