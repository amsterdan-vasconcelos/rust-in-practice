use axum::http::StatusCode;
use serde_json::Value;

use crate::app::tests::support::{json_body, request, task_count, test_app};

#[tokio::test]
async fn creates_and_persists_task() {
    let (app, database) = test_app().await;

    let response = request(
        &app,
        "POST",
        "/tasks",
        r#"{"name":"  Estudar Rust  ","description":"  Ler sobre Rust  "}"#,
        "application/json",
    )
    .await;

    assert_eq!(response.status(), StatusCode::CREATED);
    assert_eq!(response.headers()["content-type"], "application/json");

    let body: Value = json_body(response).await;

    let id = body["id"].as_str().unwrap();

    uuid::Uuid::parse_str(id).unwrap();

    assert_eq!(body["name"], "Estudar Rust");
    assert_eq!(body["description"], "  Ler sobre Rust  ");

    let (name, description): (String, Option<String>) =
        sqlx::query_as("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(id)
            .fetch_one(&database)
            .await
            .unwrap();

    assert_eq!(name, "Estudar Rust");
    assert_eq!(description.as_deref(), Some("  Ler sobre Rust  "));
}

#[tokio::test]
async fn accepts_absent_description() {
    let (app, database) = test_app().await;

    let response = request(
        &app,
        "POST",
        "/tasks",
        r#"{"name":"Estudar"}"#,
        "application/json",
    )
    .await;

    assert_eq!(response.status(), StatusCode::CREATED);

    let body: Value = json_body(response).await;

    assert_eq!(body["description"], Value::Null);
    assert_eq!(task_count(&database).await, 1);
}

#[tokio::test]
async fn native_json_ignores_unknown_fields() {
    let (app, database) = test_app().await;
    let response = request(
        &app,
        "POST",
        "/tasks",
        r#"{"name":"Estudar","extra":true}"#,
        "application/json",
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let created = json_body(response).await;
    assert_eq!(created["name"], "Estudar");
    assert_eq!(created["description"], Value::Null);
    assert!(created.get("extra").is_none());
    assert_eq!(task_count(&database).await, 1);
}
