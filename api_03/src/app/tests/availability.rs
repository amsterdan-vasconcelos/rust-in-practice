use crate::{
    app::{
        router::build_app,
        tests::support::{json_body, request, test_app},
    },
    config::http::HttpConfig,
    features::{
        list::app::interfaces::list_repository::ListRepositoryError,
        task::app::interfaces::task_repository::TaskRepositoryError,
        user::domain::user_id::TEST_USER_ID,
    },
    infra::{
        http::error::ApiError,
        turso::{database::connect, test_support::owned_test_database},
    },
};

use axum::response::IntoResponse;
use axum::{http::StatusCode, response::Response};
use serde_json::{Value, json};
use toasty::{Error, sql};
use toasty_core::driver::operation::TransactionMode;

async fn assert_unavailable(response: Response) {
    assert_eq!(response.status(), StatusCode::SERVICE_UNAVAILABLE);
    assert_eq!(
        json_body(response).await,
        json!({
            "code": "service_unavailable",
            "message": "banco temporariamente ocupado; tente novamente"
        })
    );
}

async fn check_busy_write(path: &str, body: Value) {
    let database = owned_test_database().await;
    let app = build_app(database.clone(), HttpConfig::default());
    let mut connection = connect(&database).await.expect("a conexão deveria abrir");
    let fallback_id = uuid::Uuid::new_v4().to_string();
    let list_id = body["list_id"].as_str().unwrap_or(&fallback_id);
    sql::statement("INSERT INTO lists (id, name, owner_id) VALUES (?1, 'Escola', ?2)")
        .bind(list_id)
        .bind(TEST_USER_ID)
        .exec(&mut connection)
        .await
        .expect("a lista inicial deveria ser criada");
    let transaction = connection
        .transaction_builder()
        .mode(TransactionMode::Immediate)
        .begin()
        .await
        .expect("a transação deveria obter o bloqueio de escrita");

    assert_unavailable(request(&app, "POST", path, &body.to_string()).await).await;

    transaction
        .rollback()
        .await
        .expect("a transação de teste deveria ser desfeita");
    let response = request(&app, "POST", path, &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
}

#[tokio::test]
async fn busy_list_write_returns_503_and_recovers_after_lock_release() {
    check_busy_write("/lists", json!({"name": "Compras"})).await;
}

#[tokio::test]
async fn busy_task_write_returns_503_and_recovers_after_lock_release() {
    check_busy_write(
        "/tasks",
        json!({"list_id": uuid::Uuid::new_v4().to_string(), "name": "Estudar"}),
    )
    .await;
}

#[tokio::test]
async fn serialization_failure_returns_503_without_exposing_database_details() {
    let error = Error::serialization_failure("detalhe interno");
    let list_error = ListRepositoryError::from(error.clone());
    assert!(matches!(&list_error, ListRepositoryError::Busy(_)));
    assert_unavailable(ApiError::from(list_error).into_response()).await;

    let task_error = TaskRepositoryError::from(error);
    assert!(matches!(&task_error, TaskRepositoryError::Busy(_)));
    assert_unavailable(ApiError::from(task_error).into_response()).await;
}

#[tokio::test]
async fn all_database_operations_document_503() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;

    for (path, methods) in [
        ("/lists", &["get", "post"][..]),
        ("/lists/{id}", &["get", "put", "delete"][..]),
        ("/tasks", &["post"][..]),
        ("/tasks/{id}", &["put", "delete"][..]),
        ("/lists/{id}/tasks", &["get"][..]),
    ] {
        for method in methods {
            assert_eq!(
                document["paths"][path][method]["responses"]["503"]["content"]["application/json"]
                    ["schema"]["$ref"],
                "#/components/schemas/ErrorResponse",
                "{method} {path} deveria documentar a resposta 503"
            );
        }
    }
}

#[tokio::test]
async fn exhausted_pool_returns_503_and_recovers_when_a_connection_is_returned() {
    let pool = owned_test_database().await;
    let app = build_app(pool.clone(), HttpConfig::default());
    let mut loans = Vec::new();
    for _ in 0..crate::config::database::POOL_SIZE {
        loans.push(connect(&pool).await.expect("deveria haver vaga"));
    }

    assert_unavailable(request(&app, "GET", "/lists", "").await).await;
    drop(loans.pop());
    let response = request(&app, "GET", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::OK);
}
