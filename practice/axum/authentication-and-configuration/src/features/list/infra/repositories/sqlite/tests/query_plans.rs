use crate::{
    features::list::infra::repositories::sqlite::{find_lists::SQL, tests::support::test_database},
    features::user::domain::user_id::TEST_USER_ID,
};

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    // SQL é a constante do repositório. Os valores continuam em bind.
    let query = sqlx::AssertSqlSafe(format!("EXPLAIN QUERY PLAN {SQL}"));
    let rows = sqlx::query(query)
        .bind(TEST_USER_ID)
        .bind(51)
        .bind(100)
        .fetch_all(&database)
        .await
        .expect("o plano deveria ser consultado");
    let details: Vec<_> = rows
        .iter()
        .map(|row| sqlx::Row::get::<&str, _>(row, "detail"))
        .collect();
    let plan = details.join("\n");
    assert!(plan.contains("lists_owner_name_id_idx"), "{plan}");
    assert!(!plan.contains("ORDER BY"), "{plan}");
}
