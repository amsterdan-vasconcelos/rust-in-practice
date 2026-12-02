use axum::http::StatusCode;
use serde_json::{Value, json};

use crate::app::tests::support::{create_task, json_body, put_task, task_count, test_app};

#[tokio::test]
async fn updates_task_and_preserves_id() {
    let (app, database) = test_app().await;
    let original = create_task(&app, "Original", Some("Descrição anterior")).await;
    let other = create_task(&app, "Outra", Some("Preservar")).await;
    let id = original["id"].as_str().unwrap();

    let response = put_task(
        &app,
        id,
        r#"{"name":"  Revisar Rust  ","description":"Nova descrição"}"#,
    )
    .await;

    assert_eq!(response.status(), StatusCode::OK);

    let updated: Value = json_body(response).await;

    assert_eq!(
        updated,
        json!({
            "id": id,
            "name": "Revisar Rust",
            "description": "Nova descrição"
        })
    );

    let (name, description): (String, Option<String>) =
        sqlx::query_as("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(id)
            .fetch_one(&database)
            .await
            .unwrap();

    assert_eq!(name, "Revisar Rust");
    assert_eq!(description.as_deref(), Some("Nova descrição"));

    assert_eq!(task_count(&database).await, 2);
    let other_id = other["id"].as_str().unwrap();
    let (name, description): (String, Option<String>) =
        sqlx::query_as("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(other_id)
            .fetch_one(&database)
            .await
            .unwrap();
    assert_eq!(name, "Outra");
    assert_eq!(description.as_deref(), Some("Preservar"));
}

#[tokio::test]
async fn absent_or_null_description_removes_previous_value() {
    let (app, database) = test_app().await;

    for body in [
        r#"{"name":"Revisar"}"#,
        r#"{"name":"Revisar","description":null}"#,
    ] {
        let original = create_task(&app, "Original", Some("Descrição anterior")).await;
        let id = original["id"].as_str().unwrap();

        let response = put_task(&app, id, body).await;

        assert_eq!(response.status(), StatusCode::OK);

        let updated: Value = json_body(response).await;

        assert_eq!(updated["description"], Value::Null);

        let description: Option<String> =
            sqlx::query_scalar("SELECT description FROM tasks WHERE id = ?1")
                .bind(id)
                .fetch_one(&database)
                .await
                .unwrap();

        assert_eq!(description, None);
    }
}
