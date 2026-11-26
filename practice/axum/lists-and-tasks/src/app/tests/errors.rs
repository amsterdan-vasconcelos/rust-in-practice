use axum::http::StatusCode;

use crate::app::tests::support::{json_body, request, test_app};

#[tokio::test]
async fn unknown_route_returns_json_not_found() {
    let app = test_app().await;
    let response = request(&app, "GET", "/missing", "").await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(
        json_body(response).await,
        serde_json::json!({"code": "not_found", "message": "rota não encontrada"})
    );
}

#[tokio::test]
async fn unsupported_method_returns_json_error_and_allowed_methods() {
    let app = test_app().await;
    let response = request(&app, "PATCH", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::METHOD_NOT_ALLOWED);
    let allow = response
        .headers()
        .get("allow")
        .expect("Allow deveria informar os métodos disponíveis")
        .to_str()
        .expect("Allow deveria conter texto");
    for method in ["GET", "POST"] {
        assert!(
            allow.split(',').any(|value| value.trim() == method),
            "Allow não contém {method}: {allow}"
        );
    }
    assert_eq!(
        json_body(response).await,
        serde_json::json!({"code": "method_not_allowed", "message": "método não permitido"})
    );
}
