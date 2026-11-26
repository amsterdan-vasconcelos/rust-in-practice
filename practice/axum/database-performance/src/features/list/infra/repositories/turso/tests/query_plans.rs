use toasty::sql;

use crate::{
    features::list::infra::repositories::turso::{find_lists::SQL, tests::support::test_database},
    features::user::domain::user_id::TEST_USER_ID,
};

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    let mut connection = database
        .connection()
        .await
        .expect("a conexão deveria abrir");
    let rows = sql::query(format!("EXPLAIN QUERY PLAN {SQL}"))
        .bind(TEST_USER_ID)
        .bind(51)
        .bind(100)
        .exec(&mut connection)
        .await
        .expect("o plano deveria ser consultado");
    let details: Vec<_> = rows
        .iter()
        .map(|row| {
            row.as_record().unwrap()[3]
                .as_str()
                .expect("o detalhe deveria ser texto")
        })
        .collect();
    let plan = details.join("\n");
    assert!(plan.contains("lists_owner_name_id_idx"), "{plan}");
    assert!(!plan.contains("ORDER BY"), "{plan}");
}
