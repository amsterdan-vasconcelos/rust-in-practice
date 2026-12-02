use std::time::{SystemTime, UNIX_EPOCH};

use axum::{
    Router,
    http::{StatusCode, header::CACHE_CONTROL},
};
use jsonwebtoken::{Algorithm, DecodingKey, Validation, decode};
use serde_json::{Value, json};

use crate::{
    app::tests::support::{json_body, request, test_app},
    config::http::TEST_JWT_SECRET,
};

async fn register(app: &Router) -> Value {
    let response = request(
        app,
        "POST",
        "/signup",
        r#"{"name":"Maria","email":"maria@example.com","password":"  minha-senha  "}"#,
    )
    .await;

    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}

#[tokio::test]
async fn signin_issues_signed_token_for_the_registered_user() {
    let app = test_app().await;
    let user = register(&app).await;
    let before = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();

    let response = request(
        &app,
        "POST",
        "/signin",
        r#"{"email":"  MARIA@EXAMPLE.COM  ","password":"  minha-senha  "}"#,
    )
    .await;

    let after = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();

    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(response.headers()[CACHE_CONTROL], "no-store");

    let body = json_body(response).await;
    let token = body["access_token"].as_str().unwrap();

    assert_eq!(body["token_type"], "Bearer");
    assert_eq!(body["expires_in"], 900);
    assert_eq!(body["refresh_expires_in"], 604_800);
    let refresh = body["refresh_token"].as_str().unwrap();
    assert_eq!(refresh.len(), 64);
    assert!(refresh.bytes().all(|byte| byte.is_ascii_hexdigit()));

    let claims = decode::<Value>(
        token,
        &DecodingKey::from_secret(TEST_JWT_SECRET.as_bytes()),
        &Validation::new(Algorithm::HS256),
    )
    .expect("a assinatura e a expiração deveriam ser válidas")
    .claims;

    assert_eq!(claims["sub"], user["id"]);
    assert!(
        claims["jti"]
            .as_str()
            .unwrap()
            .parse::<uuid::Uuid>()
            .is_ok()
    );
    assert!(
        claims["sid"]
            .as_str()
            .unwrap()
            .parse::<uuid::Uuid>()
            .is_ok()
    );
    let exp = claims["exp"].as_u64().unwrap();
    assert!((before + 900..=after + 900).contains(&exp));
}

#[tokio::test]
async fn signin_returns_the_same_error_for_wrong_password_and_unknown_email() {
    let app = test_app().await;
    register(&app).await;

    for body in [
        r#"{"email":"maria@example.com","password":"minha-senha"}"#,
        r#"{"email":"outra@example.com","password":"  minha-senha  "}"#,
    ] {
        let response = request(&app, "POST", "/signin", body).await;

        assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
        assert_eq!(
            json_body(response).await,
            json!({"code": "unauthorized", "message": "email ou senha inválidos"})
        );
    }
}

#[tokio::test]
async fn signin_rejects_invalid_input_before_authentication() {
    let app = test_app().await;
    let response = request(
        &app,
        "POST",
        "/signin",
        r#"{"email":"invalido","password":"minha-senha"}"#,
    )
    .await;

    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert_eq!(json_body(response).await["code"], "invalid_request");
}

#[tokio::test]
async fn openapi_documents_signin() {
    let app = test_app().await;
    let response = request(&app, "GET", "/openapi.json", "").await;
    assert_eq!(response.status(), StatusCode::OK);

    let document = json_body(response).await;
    let signin = &document["paths"]["/signin"]["post"];

    assert_eq!(signin["operationId"], "signin");
    assert_eq!(
        signin["responses"]["200"]["content"]["application/json"]["schema"]["$ref"],
        "#/components/schemas/TokenResponse"
    );
    assert_eq!(
        signin["responses"]["401"]["content"]["application/json"]["schema"]["$ref"],
        "#/components/schemas/ErrorResponse"
    );
}
