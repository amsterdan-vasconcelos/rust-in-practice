use crate::features::task::infra::repositories::sqlite::{
    find_tasks_by_list::SQL, tests::support::test_database,
};

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    // SQL é uma constante do repositório, sem dados externos.
    let statement = sqlx::AssertSqlSafe(format!("EXPLAIN QUERY PLAN {SQL}"));
    let rows: Vec<(i64, i64, i64, String)> = sqlx::query_as(statement)
        .bind("list-id")
        .bind(51)
        .bind(100)
        .fetch_all(&database)
        .await
        .expect("o plano deveria ser consultado");
    let details: Vec<_> = rows.into_iter().map(|(_, _, _, detail)| detail).collect();
    let plan = details.join(
        "
",
    );
    assert!(plan.contains("tasks_list_name_id_idx"), "{plan}");
}
