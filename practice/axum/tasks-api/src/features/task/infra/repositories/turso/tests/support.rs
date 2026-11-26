use crate::infra::database::turso::connection::open_database;
use toasty::Db;

pub(super) async fn test_database() -> Db {
    open_database(":memory:")
        .await
        .expect("o banco de teste deveria abrir")
}
