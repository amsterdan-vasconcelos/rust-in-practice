use std::time::Duration;

use toasty::{Db, sql, stmt::Value};

use crate::infra::database::turso::{connect, open_pool};

pub(super) async fn pool(size: usize) -> Db {
    open_pool(":memory:", size, Duration::from_millis(50))
        .await
        .expect("o pool deveria abrir")
}

pub(super) async fn count_entries(pool: &Db) -> i64 {
    let mut connection = connect(pool)
        .await
        .expect("a conexão deveria ser emprestada");
    let rows = sql::query("SELECT COUNT(*) FROM entries")
        .exec(&mut connection)
        .await
        .expect("a contagem deveria funcionar");
    let Value::I64(count) = rows[0].as_record_unwrap()[0] else {
        panic!("a contagem deveria ser um inteiro");
    };
    count
}
