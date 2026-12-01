use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::{list::List, list_id::ListId},
    },
    features::user::domain::user_id::UserId,
};

pub struct GetList<R> {
    repository: R,
}

impl<R: ListRepository> GetList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        id: ListId,
    ) -> Result<Option<List>, ListRepositoryError> {
        self.repository.find_by_id(owner_id, id).await
    }
}

#[cfg(test)]
mod tests {
    use crate::{
        features::list::{
            app::usecases::{
                get_list::*,
                test_repository::{
                    FailingListRepository, InMemoryListRepository, assert_persistence_source,
                },
            },
            domain::list_name::ListName,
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
}
