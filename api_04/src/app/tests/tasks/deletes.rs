use crate::app::tests::support::{
    create_list_id, create_task, default_page, json_body, request, test_app,
};
use axum::{body::to_bytes, http::StatusCode};
use serde_json::json;

#[tokio::test]
async fn deletes_only_requested_task_and_keeps_list() {
    let app = test_app().await;
    let list_id = create_list_id(&app).await;
    let first = create_task(&app, &list_id, "Primeira tarefa", None).await;
    let second = create_task(&app, &list_id, "Segunda tarefa", None).await;
    let id = first["id"].as_str().expect("a tarefa deveria ter um ID");
    let path = format!("/tasks/{id}");

    let response = request(&app, "DELETE", &path, "").await;
    assert_eq!(response.status(), StatusCode::NO_CONTENT);
    let body = to_bytes(response.into_body(), 1024)
        .await
        .expect("o corpo deveria ser legível");
    assert!(body.is_empty());

    let response = request(&app, "GET", &format!("/lists/{list_id}/tasks"), "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([second])));
    assert_eq!(
        request(&app, "GET", &format!("/lists/{list_id}"), "")
            .await
            .status(),
        StatusCode::OK
    );
    assert_eq!(
        request(&app, "DELETE", &path, "").await.status(),
        StatusCode::NOT_FOUND
    );
}

#[tokio::test]
async fn returns_not_found_for_missing_task() {
    let app = test_app().await;
    let path = format!("/tasks/{}", uuid::Uuid::new_v4());
    let response = request(&app, "DELETE", &path, "").await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(json_body(response).await["code"], "not_found");
}

#[tokio::test]
async fn rejects_invalid_id() {
    let app = test_app().await;
    let response = request(&app, "DELETE", "/tasks/invalid", "").await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert_eq!(json_body(response).await["code"], "invalid_request");
}
