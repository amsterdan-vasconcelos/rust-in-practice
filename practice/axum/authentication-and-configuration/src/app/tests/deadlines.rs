use crate::app::tests::support::{
    default_page, json_body, request, seeded_app, test_app, test_bearer,
};

use axum::{
    Router,
    body::Body,
    http::{Request, StatusCode},
};
use futures_util::{StreamExt, stream};
use serde_json::json;
use std::{io, time::Duration};
use tokio::{sync::oneshot, time};
use tower::ServiceExt;

async fn assert_deadline(app: &Router, method: &str, path: &str, body: Body) {
    let (started_tx, started_rx) = oneshot::channel();
    let mut started_tx = Some(started_tx);
    let mut stream = body.into_data_stream();
    let body = Body::from_stream(stream::poll_fn(move |context| {
        let result = stream.poll_next_unpin(context);
        if let Some(started_tx) = started_tx.take() {
            started_tx
                .send(())
                .expect("o teste deveria aguardar o corpo");
        }
        result
    }));
    let request = Request::builder()
        .method(method)
        .uri(path)
        .header("host", "localhost")
        .header("content-type", "application/json")
        .header("authorization", test_bearer())
        .body(body)
        .expect("a requisição deveria ser válida");
    let started = time::Instant::now();
    let response = tokio::spawn(app.clone().oneshot(request));

    // A autenticação usa a thread do SQLite antes de o handler ler o corpo.
    started_rx
        .await
        .expect("a leitura do corpo deveria iniciar");
    time::pause();
    let response = response
        .await
        .expect("a tarefa da requisição deveria terminar")
        .expect("o roteador deveria responder");
    let elapsed = started.elapsed();
    time::resume();

    assert!(elapsed >= Duration::from_secs(10));
    assert!(elapsed < Duration::from_secs(11));
    assert_eq!(response.status(), StatusCode::REQUEST_TIMEOUT);
    assert_eq!(
        json_body(response).await,
        json!({
            "code": "request_timeout",
            "message": "o corpo da requisição deve ser recebido em até 10 segundos"
        })
    );
}

#[tokio::test]
async fn incomplete_bodies_timeout_on_create_and_update_routes() {
    let (app, list, task) = seeded_app().await;
    let list_path = format!("/lists/{}", list["id"].as_str().expect("ID da lista"));
    let task_path = format!("/tasks/{}", task["id"].as_str().expect("ID da tarefa"));
    for (method, path) in [
        ("POST", "/lists"),
        ("PUT", &list_path),
        ("POST", "/tasks"),
        ("PUT", &task_path),
    ] {
        let body = Body::from_stream(stream::pending::<Result<String, io::Error>>());
        assert_deadline(&app, method, path, body).await;
    }
    assert_eq!(
        json_body(request(&app, "GET", "/lists", "").await).await,
        default_page(json!([list]))
    );
    let path = format!(
        "/lists/{}/tasks",
        task["list_id"].as_str().expect("ID da lista")
    );
    assert_eq!(
        json_body(request(&app, "GET", &path, "").await).await,
        default_page(json!([task]))
    );
}

#[tokio::test]
async fn receiving_chunks_does_not_reset_body_deadline() {
    let app = test_app().await;
    let chunks = stream::unfold((), |()| async {
        tokio::time::sleep(Duration::from_secs(3)).await;
        Some((Ok::<_, io::Error>(" "), ()))
    });
    assert_deadline(&app, "POST", "/lists", Body::from_stream(chunks)).await;
}

#[tokio::test]
async fn json_routes_document_request_timeout() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;
    for (path, method) in [
        ("/lists", "post"),
        ("/lists/{id}", "put"),
        ("/tasks", "post"),
        ("/tasks/{id}", "put"),
    ] {
        assert_eq!(
            document["paths"][path][method]["responses"]["408"]["content"]["application/json"]["schema"]
                ["$ref"],
            "#/components/schemas/ErrorResponse"
        );
    }
}
