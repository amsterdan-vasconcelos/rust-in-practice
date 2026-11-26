use std::time::{SystemTime, UNIX_EPOCH};

use crate::{
    app::router::build_app,
    config::http::{HttpConfig, TEST_JWT_SECRET},
    features::user::{domain::user_id::test_user_id, infra::jwt::JwtIssuer},
    infra::database::turso::test_support::{TEST_SESSION_ID, owned_test_database},
};
use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, StatusCode, header::AUTHORIZATION},
    response::Response,
};
use serde_json::{Value, json};
use tower::ServiceExt;

pub(super) async fn test_app() -> Router {
    build_app(owned_test_database().await, HttpConfig::default())
}

pub(super) fn test_bearer() -> String {
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();
    let token = JwtIssuer::new(TEST_JWT_SECRET.as_bytes())
        .issue(test_user_id(), TEST_SESSION_ID, now + 900)
        .expect("o token de teste deveria ser emitido");
    format!("Bearer {token}")
}

pub(super) async fn request(app: &Router, method: &str, path: &str, body: &str) -> Response {
    let bearer = test_bearer();
    request_with_authorization(app, method, path, body, Some(&bearer)).await
}

pub(super) async fn request_with_authorization(
    app: &Router,
    method: &str,
    path: &str,
    body: &str,
    authorization: Option<&str>,
) -> Response {
    let mut builder = Request::builder()
        .method(method)
        .uri(path)
        .header("host", "localhost")
        .header("content-type", "application/json");

    if let Some(value) = authorization {
        builder = builder.header(AUTHORIZATION, value);
    }

    let request = builder
        .body(Body::from(body.to_owned()))
        .expect("a requisição HTTP de teste deveria ser construída");

    app.clone()
        .oneshot(request)
        .await
        .expect("o roteador deveria processar a requisição")
}

pub(super) async fn json_body(response: Response) -> Value {
    assert_eq!(response.headers()["content-type"], "application/json");
    let bytes = to_bytes(response.into_body(), 1024 * 1024)
        .await
        .expect("o corpo da resposta deveria ser legível");
    serde_json::from_slice(&bytes).expect("a resposta deveria conter JSON válido")
}

pub(super) fn default_page(items: Value) -> Value {
    json!({"items": items, "pagination": {"limit": 50, "offset": 0, "has_more": false}})
}

pub(super) async fn create_list_id(app: &Router) -> String {
    let response = request(app, "POST", "/lists", r#"{"name":"Escola"}"#).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await["id"]
        .as_str()
        .expect("a lista criada deveria ter um ID textual")
        .to_string()
}

pub(super) async fn create_task(
    app: &Router,
    list_id: &str,
    name: &str,
    description: Option<&str>,
) -> Value {
    let body = json!({"list_id": list_id, "name": name, "description": description});
    let response = request(app, "POST", "/tasks", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}

pub(super) async fn seeded_app() -> (Router, Value, Value) {
    let app = test_app().await;
    let response = request(&app, "POST", "/lists", r#"{"name":"Escola"}"#).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let list = json_body(response).await;
    let body = json!({"list_id": list["id"], "name": "Estudar", "description": "Texto anterior"});
    let response = request(&app, "POST", "/tasks", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let task = json_body(response).await;
    (app, list, task)
}

pub(super) async fn register_bearer(app: &Router, email: &str) -> String {
    let tokens = register_session(app, email).await;
    format!("Bearer {}", tokens["access_token"].as_str().unwrap())
}

pub(super) async fn register_session(app: &Router, email: &str) -> Value {
    let body = json!({"name":"Fixture", "email":email, "password":"minha-senha"});
    let response =
        request_with_authorization(app, "POST", "/signup", &body.to_string(), None).await;
    assert_eq!(response.status(), StatusCode::CREATED);

    signin_session(app, email).await
}

pub(super) async fn signin_session(app: &Router, email: &str) -> Value {
    let body = json!({"email":email, "password":"minha-senha"});
    let response =
        request_with_authorization(app, "POST", "/signin", &body.to_string(), None).await;
    assert_eq!(response.status(), StatusCode::OK);
    json_body(response).await
}

pub(super) async fn renew(app: &Router, refresh_token: &str) -> Response {
    let body = json!({"refresh_token": refresh_token}).to_string();
    request_with_authorization(app, "POST", "/refresh", &body, None).await
}
