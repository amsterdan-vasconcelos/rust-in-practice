use crate::{
    app::tests::{
        request_logs::support::{LogOutput, subscriber},
        support::{request, test_app, test_bearer},
    },
    infra::http::{error::ApiError, trace},
};
use axum::{
    Router,
    body::Body,
    http::{Request, StatusCode},
};
use std::io;
use tower::ServiceExt;
use tracing::instrument::WithSubscriber;

#[tokio::test]
async fn request_log_has_method_path_status_and_latency_without_request_contents() {
    let app = test_app().await;
    let output = LogOutput::default();
    let request = Request::builder()
        .method("POST")
        .uri("/lists?private_query=hidden")
        .header("host", "localhost")
        .header("content-type", "application/json")
        .header("authorization", test_bearer())
        .header("x-private-header", "hidden-header-value")
        .body(Body::from(r#"{"name":"private-body-value"}"#))
        .expect("a requisição deveria ser válida");

    let response = app
        .oneshot(request)
        .with_subscriber(subscriber(output.clone(), "info"))
        .await
        .expect("o roteador deveria responder");

    assert_eq!(response.status(), StatusCode::CREATED);
    let logs = output.text();
    for field in ["method=POST", "path=/lists", "status=201", "latency_ms="] {
        assert!(logs.contains(field), "campo ausente: {field}; logs: {logs}");
    }
    for content in ["private_query", "hidden-header-value", "private-body-value"] {
        assert!(
            !logs.contains(content),
            "conteúdo indevido nos logs: {content}"
        );
    }
}

#[tokio::test]
async fn internal_error_is_logged_in_request_span() {
    let app = Router::new()
        .route(
            "/failure",
            axum::routing::get(|| async {
                ApiError::Internal(Box::new(io::Error::other("falha simulada no banco")))
            }),
        )
        .layer(trace::layer());
    let output = LogOutput::default();

    let response = request(&app, "GET", "/failure", "")
        .with_subscriber(subscriber(output.clone(), "info"))
        .await;

    assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);
    let logs = output.text();
    let error = logs
        .lines()
        .find(|line| line.contains("erro interno ao atender requisição"))
        .expect("o erro interno deveria ser registrado");
    assert!(error.contains("method=GET"));
    assert!(error.contains("path=/failure"));
    assert!(
        logs.contains("status=500"),
        "resposta ausente nos logs: {logs}"
    );
}

#[tokio::test]
async fn warn_filter_suppresses_info_request_logs() {
    let app = test_app().await;
    let output = LogOutput::default();

    let response = request(&app, "GET", "/health", "")
        .with_subscriber(subscriber(output.clone(), "warn"))
        .await;

    assert_eq!(response.status(), StatusCode::OK);
    assert!(output.text().is_empty());
}

#[test]
fn captures_event_first_used_on_thread_without_local_subscriber() {
    fn emit_probe() {
        tracing::info!("evento de diagnóstico do teste");
    }

    let output = LogOutput::default();
    let dispatch = tracing::Dispatch::new(subscriber(output.clone(), "info"));

    std::thread::spawn(emit_probe)
        .join()
        .expect("a thread sem captura local deveria terminar");
    assert!(output.text().is_empty());

    tracing::dispatcher::with_default(&dispatch, emit_probe);

    assert!(output.text().contains("evento de diagnóstico do teste"));
}
