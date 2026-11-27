use toasty::{Db, sql, stmt::Value};

use axum::{Router, http::StatusCode};
use serde_json::json;

use crate::app::tests::support::{json_body, request, test_app};
use crate::{
    app::router::build_app,
    config::http::HttpConfig,
    features::user::{
        app::interfaces::user_repository::UserRepository,
        domain::{user_email::UserEmail, user_id::UserId},
        infra::repositories::turso::turso_user_repository::TursoUserRepository,
    },
    infra::database::turso::{connect, open_database},
};

async fn signup_app() -> (Router, Db) {
    let pool = open_database(":memory:").await.unwrap();
    let app = build_app(pool.clone(), HttpConfig::default());
    (app, pool)
}

#[tokio::test]
async fn signup_creates_user_and_returns_only_public_fields() {
    let (app, pool) = signup_app().await;
    let response = request(
        &app,
        "POST",
        "/signup",
        r#"{"name":"  Maria Silva  ","email":"  Maria@Example.COM  ","password":"minha-senha"}"#,
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);

    let body = json_body(response).await;
    let id: UserId = body["id"].as_str().unwrap().parse().unwrap();
    assert_eq!(
        body,
        json!({"id": id.to_string(), "name": "Maria Silva", "email": "maria@example.com"})
    );

    let repository = TursoUserRepository::new(pool);
    let email = UserEmail::try_from("maria@example.com".to_string()).unwrap();
    let saved = repository.find_by_email(&email).await.unwrap().unwrap();

    assert_eq!(saved.id, id);
    assert!(saved.password_hash.as_str().starts_with("$argon2id$"));
}

#[tokio::test]
async fn signup_returns_conflict_for_duplicate_email() {
    let app = test_app().await;
    let first = request(
        &app,
        "POST",
        "/signup",
        r#"{"name":"Maria","email":"maria@example.com","password":"primeira-senha"}"#,
    )
    .await;
    assert_eq!(first.status(), StatusCode::CREATED);

    let repeated = request(
        &app,
        "POST",
        "/signup",
        r#"{"name":"Outra pessoa","email":"  MARIA@EXAMPLE.COM  ","password":"outra-senha"}"#,
    )
    .await;

    assert_eq!(repeated.status(), StatusCode::CONFLICT);
    assert_eq!(
        json_body(repeated).await,
        json!({"code": "conflict", "message": "email já cadastrado"})
    );
}

#[tokio::test]
async fn signup_rejects_invalid_inputs_without_creating_users() {
    let (app, pool) = signup_app().await;

    for body in [
        r#"{"name":" ","email":"maria@example.com","password":"minha-senha"}"#,
        r#"{"name":"Maria","email":"inválido","password":"minha-senha"}"#,
        r#"{"name":"Maria","email":"maria@example.com","password":"curta"}"#,
    ] {
        let response = request(&app, "POST", "/signup", body).await;
        assert_eq!(response.status(), StatusCode::BAD_REQUEST);
        assert_eq!(json_body(response).await["code"], "invalid_request");
    }

    let response = request(
        &app,
        "POST",
        "/signup",
        r#"{"name":"Maria","email":"maria@example.com","password":"minha-senha","role":"admin"}"#,
    )
    .await;
    assert_eq!(response.status(), StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(json_body(response).await["code"], "invalid_json");

    let mut connection = connect(&pool).await.unwrap();
    let rows = sql::query("SELECT COUNT(*) FROM users")
        .exec(&mut connection)
        .await
        .unwrap();
    assert_eq!(rows[0].as_record_unwrap()[0], Value::I64(0));
}

#[tokio::test]
async fn openapi_documents_signup_with_separate_request_and_response() {
    let app = test_app().await;
    let response = request(&app, "GET", "/openapi.json", "").await;
    assert_eq!(response.status(), StatusCode::OK);

    let document = json_body(response).await;
    let signup = &document["paths"]["/signup"]["post"];
    assert_eq!(signup["operationId"], "signup");
    assert_eq!(
        signup["requestBody"]["content"]["application/json"]["schema"]["$ref"],
        "#/components/schemas/SignupRequest"
    );
    assert_eq!(
        signup["responses"]["201"]["content"]["application/json"]["schema"]["$ref"],
        "#/components/schemas/UserResponse"
    );

    for status in [
        "400", "403", "408", "409", "413", "415", "422", "500", "503",
    ] {
        assert_eq!(
            signup["responses"][status]["content"]["application/json"]["schema"]["$ref"],
            "#/components/schemas/ErrorResponse"
        );
    }

    let schemas = &document["components"]["schemas"];
    assert_eq!(schemas["SignupRequest"]["additionalProperties"], false);
    assert_eq!(
        schemas["SignupRequest"]["properties"]["password"]["writeOnly"],
        true
    );

    let fields = schemas["UserResponse"]["properties"].as_object().unwrap();
    assert_eq!(fields.len(), 3);
    for field in ["id", "name", "email"] {
        assert!(fields.contains_key(field));
    }
}
