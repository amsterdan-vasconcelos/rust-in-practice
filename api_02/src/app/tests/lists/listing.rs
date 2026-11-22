use crate::app::tests::support::{create_list, default_page, json_body, request, test_app};
use axum::http::StatusCode;
use serde_json::json;

#[tokio::test]
async fn returns_empty_when_no_lists_exist() {
    let app = test_app().await;
    let response = request(&app, "GET", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([])));
}

#[tokio::test]
async fn returns_created_list_by_id() {
    let app = test_app().await;
    let created = create_list(&app, "Compras").await;
    let id = created["id"]
        .as_str()
        .expect("a lista deveria ter um ID textual");
    let path = format!("/lists/{id}");

    let response = request(&app, "GET", &path, "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, created);
}

#[tokio::test]
async fn rejects_invalid_list_id() {
    let app = test_app().await;
    let response = request(&app, "GET", "/lists/invalid", "").await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    let error = json_body(response).await;
    assert_eq!(error["code"], "invalid_request");
    assert!(error["message"].is_string());
}
