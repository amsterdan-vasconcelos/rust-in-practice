use toasty::sql;

use crate::features::list::infra::repositories::turso::find_lists::SQL;
use crate::features::list::infra::repositories::turso::tests::support::test_database;

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let rows = sql::query(format!("EXPLAIN QUERY PLAN {SQL}"))
        .bind(51)
        .bind(100)
        .exec(&mut connection)
        .await
        .expect("o plano deveria ser consultado");
    let details: Vec<_> = rows
        .iter()
        .map(|row| {
            row.as_record_unwrap()[3]
                .as_str()
                .expect("o detalhe deveria ser texto")
        })
        .collect();
    let plan = details.join("\n");
    assert!(plan.contains("lists_name_id_idx"), "{plan}");
    assert!(!plan.contains("ORDER BY"), "{plan}");
}
