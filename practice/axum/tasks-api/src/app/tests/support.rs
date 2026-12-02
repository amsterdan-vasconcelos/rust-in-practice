use std::sync::Arc;

use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, StatusCode},
    response::Response,
};
use serde_json::{Value, json};
use sqlx::SqlitePool;
use tower::ServiceExt;

use crate::{
    features::task::infra::services::TaskServices,
    infra::database::sqlite::connection::open_database,
};

pub async fn test_app() -> (Router, SqlitePool) {
    let database = open_database(":memory:").await.unwrap();
    let app = crate::app::router::router(Arc::new(TaskServices::new(database.clone())));

    (app, database)
}

pub async fn request(
    app: &Router,
    method: &str,
    uri: &str,
    body: &str,
    content_type: &str,
) -> Response {
    app.clone()
        .oneshot(
            Request::builder()
                .method(method)
                .uri(uri)
                .header("content-type", content_type)
                .body(Body::from(body.to_owned()))
                .unwrap(),
        )
        .await
        .unwrap()
}

pub async fn text_body(response: Response) -> String {
    let bytes = to_bytes(response.into_body(), 1024 * 1024).await.unwrap();

    String::from_utf8(bytes.to_vec()).unwrap()
}

pub async fn task_count(database: &SqlitePool) -> i64 {
    sqlx::query_scalar("SELECT COUNT(*) FROM tasks")
        .fetch_one(database)
        .await
        .unwrap()
}

pub async fn json_body(response: Response) -> Value {
    assert_eq!(response.headers()["content-type"], "application/json");
    serde_json::from_str(&text_body(response).await).expect("a resposta deveria conter JSON válido")
}

pub async fn create_task(app: &Router, name: &str, description: Option<&str>) -> Value {
    let body = json!({"name": name, "description": description});
    let response = request(app, "POST", "/tasks", &body.to_string(), "application/json").await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}

pub async fn put_task(app: &Router, id: &str, body: &str) -> Response {
    request(
        app,
        "PUT",
        &format!("/tasks/{id}"),
        body,
        "application/json",
    )
    .await
}
