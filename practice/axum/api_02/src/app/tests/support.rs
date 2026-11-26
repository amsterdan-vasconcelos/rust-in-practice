use crate::{
    app::router::router, app_state::AppState, infra::turso::database::connection::open_database,
};
use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, Response, StatusCode},
};
use serde_json::{Value, json};
use toasty::Connection;
use tower::ServiceExt;
pub(super) async fn test_app() -> Router {
    test_app_with_connection().await.0
}

pub(super) async fn test_app_with_connection() -> (Router, Connection) {
    let database = open_database(":memory:")
        .await
        .expect("o banco deveria abrir");
    let connection = crate::infra::turso::database::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    (router(AppState::new(database)), connection)
}

pub(super) async fn request(app: &Router, method: &str, uri: &str, body: &str) -> Response<Body> {
    app.clone()
        .oneshot(
            Request::builder()
                .method(method)
                .uri(uri)
                .header("content-type", "application/json")
                .body(Body::from(body.to_owned()))
                .expect("a requisição deveria ser válida"),
        )
        .await
        .expect("o router deveria responder")
}

pub(super) async fn json_body(response: Response<Body>) -> Value {
    let content_type = response
        .headers()
        .get("content-type")
        .expect("a resposta JSON deveria informar Content-Type");
    assert_eq!(content_type, "application/json");
    let bytes = to_bytes(response.into_body(), 1024 * 1024)
        .await
        .expect("o corpo deveria ser legível");
    serde_json::from_slice(&bytes).expect("a resposta deveria conter JSON")
}

pub(super) fn default_page(items: Value) -> Value {
    json!({"items":items,"pagination":{"limit":50,"offset":0,"has_more":false}})
}

pub(super) async fn create_list(app: &Router, name: &str) -> Value {
    let body = json!({"name": name});
    let response = request(app, "POST", "/lists", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}

pub(super) async fn create_list_id(app: &Router) -> String {
    create_list(app, "Escola").await["id"]
        .as_str()
        .expect("a lista deveria ter um ID textual")
        .to_owned()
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
