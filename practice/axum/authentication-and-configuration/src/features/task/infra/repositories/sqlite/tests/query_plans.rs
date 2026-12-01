use crate::{
    features::task::infra::repositories::sqlite::{
        find_tasks_by_list::SQL, tests::support::test_database,
    },
    features::user::domain::user_id::TEST_USER_ID,
};

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    // SQL é a constante do repositório. Os valores continuam em bind.
    let query = sqlx::AssertSqlSafe(format!("EXPLAIN QUERY PLAN {SQL}"));
    let rows = sqlx::query(query)
        .bind("list-id")
        .bind(51)
        .bind(100)
        .bind(TEST_USER_ID)
        .fetch_all(&database)
        .await
        .expect("o plano deveria ser consultado");
    let details: Vec<_> = rows
        .iter()
        .map(|row| sqlx::Row::get::<&str, _>(row, "detail"))
        .collect();
    let plan = details.join("\n");
    assert!(plan.contains("tasks_list_name_id_idx"), "{plan}");
}
