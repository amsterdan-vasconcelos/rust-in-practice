use crate::app::tests::support::{
    create_list_id, create_task, default_page, json_body, request, test_app,
};
use axum::{Router, http::StatusCode};
use serde_json::{Value, json};

async fn original_task(app: &Router) -> Value {
    let list_id = create_list_id(app).await;
    create_task(app, &list_id, "Estudar", Some("Descrição anterior")).await
}

async fn check_update(body: Value, expected_description: Value) {
    let app = test_app().await;
    let original = original_task(&app).await;
    let id = original["id"].as_str().expect("a tarefa deveria ter um ID");
    let response = request(&app, "PUT", &format!("/tasks/{id}"), &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::OK);
    let updated = json_body(response).await;
    assert_eq!(updated["id"], original["id"]);
    assert_eq!(updated["list_id"], original["list_id"]);
    assert_eq!(updated["name"], "Revisar Rust");
    assert_eq!(updated.get("description"), Some(&expected_description));

    let list_id = original["list_id"]
        .as_str()
        .expect("a tarefa deveria pertencer a uma lista");
    let response = request(&app, "GET", &format!("/lists/{list_id}/tasks"), "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([updated])));
}

#[tokio::test]
async fn updates_name_and_description() {
    for text in ["Texto novo", ""] {
        check_update(
            json!({"name":" Revisar Rust ", "description":text}),
            json!(text),
        )
        .await;
    }
}

#[tokio::test]
async fn null_removes_description() {
    check_update(
        json!({"name":"Revisar Rust", "description":null}),
        Value::Null,
    )
    .await;
}

#[tokio::test]
async fn omitted_description_keeps_previous_value() {
    check_update(json!({"name":"Revisar Rust"}), json!("Descrição anterior")).await;
}

#[tokio::test]
async fn returns_not_found_for_missing_task() {
    let app = test_app().await;
    let path = format!("/tasks/{}", uuid::Uuid::new_v4());
    let response = request(&app, "PUT", &path, r#"{"name":"Revisar"}"#).await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(json_body(response).await["code"], "not_found");
}

#[tokio::test]
async fn rejects_invalid_task_id() {
    let app = test_app().await;
    let response = request(&app, "PUT", "/tasks/invalid", r#"{"name":"Revisar"}"#).await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert_eq!(json_body(response).await["code"], "invalid_request");
}

#[tokio::test]
async fn rejects_empty_name_without_changing_task() {
    let app = test_app().await;
    let original = original_task(&app).await;
    let id = original["id"].as_str().expect("a tarefa deveria ter um ID");
    let response = request(&app, "PUT", &format!("/tasks/{id}"), r#"{"name":"   "}"#).await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    let list_id = original["list_id"]
        .as_str()
        .expect("a tarefa deveria pertencer a uma lista");
    let response = request(&app, "GET", &format!("/lists/{list_id}/tasks"), "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([original])));
}

#[tokio::test]
async fn rejects_invalid_description_fields_without_changing_task() {
    let app = test_app().await;
    let original = original_task(&app).await;
    let id = original["id"].as_str().expect("a tarefa deveria ter um ID");
    for body in [
        r#"{"name":"Revisar","descripton":"Novo texto"}"#,
        r#"{"name":"Revisar","description":123}"#,
    ] {
        let response = request(&app, "PUT", &format!("/tasks/{id}"), body).await;
        assert_eq!(response.status(), StatusCode::UNPROCESSABLE_ENTITY);
        assert_eq!(json_body(response).await["code"], "invalid_json");
    }

    let list_id = original["list_id"]
        .as_str()
        .expect("a tarefa deveria pertencer a uma lista");
    let response = request(&app, "GET", &format!("/lists/{list_id}/tasks"), "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([original])));
}
