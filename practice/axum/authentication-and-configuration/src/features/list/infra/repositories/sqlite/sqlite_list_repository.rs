use sqlx::SqlitePool;

use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::sqlite::{
            delete_list::delete_list, find_list::find_list, find_lists::find_lists,
            save_list::save_list, update_list::update_list,
        },
    },
    features::user::domain::user_id::UserId,
    shared::pagination::Pagination,
};

pub struct SqliteListRepository {
    pool: SqlitePool,
}

impl SqliteListRepository {
    pub fn new(pool: SqlitePool) -> Self {
        Self { pool }
    }
}

impl ListRepository for SqliteListRepository {
    async fn save(&self, owner_id: UserId, list: &List) -> Result<(), ListRepositoryError> {
        save_list(&self.pool, owner_id, list).await
    }

    async fn find_all(
        &self,
        owner_id: UserId,
        pagination: Pagination,
    ) -> Result<Vec<List>, ListRepositoryError> {
        find_lists(&self.pool, owner_id, pagination).await
    }

    async fn find_by_id(
        &self,
        owner_id: UserId,
        id: ListId,
    ) -> Result<Option<List>, ListRepositoryError> {
        find_list(&self.pool, owner_id, id).await
    }

    async fn update_name(
        &self,
        owner_id: UserId,
        id: ListId,
        name: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        update_list(&self.pool, owner_id, id, name).await
    }

    async fn delete(
        &self,
        owner_id: UserId,
        id: ListId,
    ) -> Result<DeleteListOutcome, ListRepositoryError> {
        delete_list(&self.pool, owner_id, id).await
    }
}
