use crate::infra::turso::database::connection::open_database;
use toasty::Db;

pub(super) async fn test_database() -> Db {
    open_database(":memory:")
        .await
        .expect("o banco em memória deveria abrir")
}
