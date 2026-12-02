use uuid::Uuid;

use crate::infra::database::sqlite::{
    connection::open_database,
    error::{QueryFailure, classify},
    tests::support::TemporaryDatabase,
};

#[tokio::test]
async fn each_connection_rejects_tasks_without_an_existing_list() {
    let temporary = TemporaryDatabase::new();
    let path = temporary.path();
    let first = open_database(&path).await.unwrap();
    let second = open_database(&path).await.unwrap();

    for database in [&first, &second] {
        let error = sqlx::query("INSERT INTO tasks (id, list_id, name) VALUES (?1, ?2, ?3)")
            .bind(Uuid::new_v4().to_string())
            .bind(Uuid::new_v4().to_string())
            .bind("Órfã")
            .execute(database)
            .await
            .expect_err("cada conexão deveria aplicar a chave estrangeira");
        assert!(matches!(classify(&error), QueryFailure::Constraint));
    }

    let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM tasks")
        .fetch_one(&first)
        .await
        .unwrap();
    assert_eq!(count, 0);
    first.close().await;
    second.close().await;
}
