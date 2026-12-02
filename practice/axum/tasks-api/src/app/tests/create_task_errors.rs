use axum::http::StatusCode;
use serde_json::json;

use crate::app::tests::support::{request, task_count, test_app, text_body};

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

    sqlx::query("DROP TABLE tasks")
        .execute(&database)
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
