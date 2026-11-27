use axum::http::StatusCode;
use serde_json::json;

use crate::app::tests::support::{
    json_body, register_bearer, request_with_authorization, test_app,
};

#[tokio::test]
async fn collections_and_mutations_are_scoped_to_the_user() {
    let app = test_app().await;
    let alice = register_bearer(&app, "alice@example.test").await;
    let bob = register_bearer(&app, "bob@example.test").await;

    let response = request_with_authorization(
        &app,
        "POST",
        "/lists",
        r#"{"name":"Lista da Alice"}"#,
        Some(&alice),
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let list = json_body(response).await;
    let list_id = list["id"].as_str().unwrap();
    let list_path = format!("/lists/{list_id}");
    let tasks_path = format!("{list_path}/tasks");

    let task_body = json!({"list_id": list_id, "name": "Tarefa da Alice"}).to_string();
    let response =
        request_with_authorization(&app, "POST", "/tasks", &task_body, Some(&alice)).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let task = json_body(response).await;
    let task_path = format!("/tasks/{}", task["id"].as_str().unwrap());

    let response = request_with_authorization(
        &app,
        "POST",
        "/lists",
        r#"{"name":"Lista do Bob"}"#,
        Some(&bob),
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let bob_list = json_body(response).await;

    for (authorization, own_list) in [(&alice, &list), (&bob, &bob_list)] {
        let response =
            request_with_authorization(&app, "GET", "/lists?limit=1", "", Some(authorization))
                .await;
        assert_eq!(response.status(), StatusCode::OK);
        let page = json_body(response).await;
        assert_eq!(page["items"], json!([own_list]));
        assert_eq!(page["pagination"]["has_more"], false);
    }

    for (method, path, body) in [
        ("GET", list_path.as_str(), ""),
        ("PUT", list_path.as_str(), r#"{"name":"Tentativa"}"#),
        ("DELETE", list_path.as_str(), ""),
        ("GET", tasks_path.as_str(), ""),
        ("POST", "/tasks", task_body.as_str()),
        ("PUT", task_path.as_str(), r#"{"name":"Tentativa"}"#),
        ("DELETE", task_path.as_str(), ""),
    ] {
        let response = request_with_authorization(&app, method, path, body, Some(&bob)).await;
        assert_eq!(response.status(), StatusCode::NOT_FOUND, "{method} {path}");
        assert_eq!(json_body(response).await["code"], "not_found");
    }

    let response = request_with_authorization(&app, "GET", &list_path, "", Some(&alice)).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, list);

    let response = request_with_authorization(&app, "GET", &tasks_path, "", Some(&alice)).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await["items"], json!([task]));
}
