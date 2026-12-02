use crate::infra::http::path::ApiPath;
use axum::{
    Json, Router,
    body::{Body, to_bytes},
    http::{Request, StatusCode},
    response::Response,
    routing::get,
};
use serde_json::json;
use tower::ServiceExt;

async fn show_id(ApiPath(id): ApiPath<u32>) -> Json<u32> {
    Json(id)
}

async fn response_for(id: &str) -> Response {
    Router::new()
        .route("/items/{id}", get(show_id))
        .oneshot(
            Request::builder()
                .uri(format!("/items/{id}"))
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap()
}

#[tokio::test]
async fn converts_route_parameter_to_requested_type() {
    let response = response_for("42").await;
    assert_eq!(response.status(), StatusCode::OK);
    let bytes = to_bytes(response.into_body(), 1024).await.unwrap();
    assert_eq!(serde_json::from_slice::<u32>(&bytes).unwrap(), 42);
}

#[tokio::test]
async fn invalid_value_or_encoding_returns_json_bad_request() {
    for id in ["invalid", "%FF"] {
        let response = response_for(id).await;
        assert_eq!(response.status(), StatusCode::BAD_REQUEST, "{id}");
        assert_eq!(response.headers()["content-type"], "application/json");
        let bytes = to_bytes(response.into_body(), 4096).await.unwrap();
        let error: serde_json::Value = serde_json::from_slice(&bytes).unwrap();
        assert_eq!(error["code"], json!("invalid_request"));
        assert!(
            error["message"]
                .as_str()
                .is_some_and(|value| !value.is_empty())
        );
    }
}
