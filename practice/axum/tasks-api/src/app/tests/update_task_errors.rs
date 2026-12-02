use axum::http::StatusCode;
use serde_json::json;

use crate::app::tests::support::{create_task, put_task, task_count, test_app, text_body};

#[tokio::test]
async fn missing_task_returns_not_found() {
    let (app, database) = test_app().await;

    let response = put_task(
        &app,
        &uuid::Uuid::new_v4().to_string(),
        r#"{"name":"Revisar"}"#,
    )
    .await;

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(text_body(response).await, "tarefa não encontrada");
    assert_eq!(task_count(&database).await, 0);
}

#[tokio::test]
async fn rejects_invalid_requests_without_changing_task() {
    let (app, database) = test_app().await;
    let original = create_task(&app, "Original", Some("Descrição anterior")).await;
    let id = original["id"].as_str().unwrap();

    for (body, expected) in [
        (json!({"name":"   "}).to_string(), StatusCode::BAD_REQUEST),
        (
            json!({"name":"a".repeat(201)}).to_string(),
            StatusCode::BAD_REQUEST,
        ),
        (
            json!({
                "name":"Nome",
                "description":"a".repeat(5_001)
            })
            .to_string(),
            StatusCode::BAD_REQUEST,
        ),
        ("{}".to_string(), StatusCode::UNPROCESSABLE_ENTITY),
        (
            r#"{"name":123}"#.to_string(),
            StatusCode::UNPROCESSABLE_ENTITY,
        ),
        (r#"{"name":"#.to_string(), StatusCode::BAD_REQUEST),
    ] {
        assert_eq!(put_task(&app, id, &body).await.status(), expected);
    }

    let (name, description): (String, Option<String>) =
        sqlx::query_as("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(id)
            .fetch_one(&database)
            .await
            .unwrap();

    assert_eq!(name, "Original");
    assert_eq!(description.as_deref(), Some("Descrição anterior"));
}

#[tokio::test]
async fn persistence_failure_returns_internal_server_error() {
    let (app, database) = test_app().await;

    sqlx::query("DROP TABLE tasks")
        .execute(&database)
        .await
        .unwrap();

    let response = put_task(&app, "missing", r#"{"name":"Nome"}"#).await;

    assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);

    assert_eq!(
        text_body(response).await,
        "não foi possível atualizar a tarefa"
    );
}
