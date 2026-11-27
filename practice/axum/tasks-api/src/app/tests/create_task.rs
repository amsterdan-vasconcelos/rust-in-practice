use axum::http::StatusCode;
use serde_json::{Value, json};

use crate::app::tests::support::{json_body, request, task_count, test_app, text_body};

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

    let rows = toasty::sql::query("SELECT name, description FROM tasks WHERE id = ?1")
        .bind(id)
        .exec(&mut database.clone())
        .await
        .unwrap();

    let row = rows[0].as_record_unwrap();

    assert_eq!(row[0].as_str().unwrap(), "Estudar Rust");
    assert_eq!(row[1].as_str().unwrap(), "  Ler sobre Rust  ");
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
async fn rejects_invalid_fields_without_saving() {
    let (app, database) = test_app().await;

    for body in [
        json!({"name":"   "}),
        json!({"name":"a".repeat(201)}),
        json!({
            "name":"Estudar",
            "description":"a".repeat(5001)
        }),
    ] {
        let response = request(
            &app,
            "POST",
            "/tasks",
            &body.to_string(),
            "application/json",
        )
        .await;

        assert_eq!(response.status(), StatusCode::BAD_REQUEST);
        assert!(!text_body(response).await.is_empty());
    }

    assert_eq!(task_count(&database).await, 0);
}

#[tokio::test]
async fn uses_native_json_rejections() {
    let (app, database) = test_app().await;

    for (body, content_type, status) in [
        (r#"{"name":"#, "application/json", StatusCode::BAD_REQUEST),
        (
            r#"{}"#,
            "application/json",
            StatusCode::UNPROCESSABLE_ENTITY,
        ),
        (
            r#"{"name":123}"#,
            "application/json",
            StatusCode::UNPROCESSABLE_ENTITY,
        ),
        (
            r#"{"name":"Estudar"}"#,
            "text/plain",
            StatusCode::UNSUPPORTED_MEDIA_TYPE,
        ),
    ] {
        let response = request(&app, "POST", "/tasks", body, content_type).await;

        assert_eq!(response.status(), status);
        assert!(
            response.headers()["content-type"]
                .to_str()
                .unwrap()
                .starts_with("text/plain")
        );
    }

    assert_eq!(task_count(&database).await, 0);
}

#[tokio::test]
async fn persistence_failure_returns_internal_server_error() {
    let (app, database) = test_app().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database.clone())
        .await
        .unwrap();

    let response = request(
        &app,
        "POST",
        "/tasks",
        r#"{"name":"Estudar"}"#,
        "application/json",
    )
    .await;

    assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);

    assert_eq!(text_body(response).await, "não foi possível criar a tarefa");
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
