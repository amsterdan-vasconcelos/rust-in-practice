use std::time::{SystemTime, UNIX_EPOCH};

use axum::http::{StatusCode, header::WWW_AUTHENTICATE};
use jsonwebtoken::{Algorithm, EncodingKey, Header, encode};
use serde_json::{Value, json};

use crate::app::tests::support::{
    json_body, register_bearer, request_with_authorization, test_app,
};
use crate::{
    config::http::TEST_JWT_SECRET, features::user::domain::user_id::TEST_USER_ID,
    infra::database::turso::test_support::TEST_SESSION_ID,
};

const PROTECTED: [(&str, &str); 10] = [
    ("GET", "/lists"),
    ("POST", "/lists"),
    ("GET", "/lists/{id}"),
    ("PUT", "/lists/{id}"),
    ("DELETE", "/lists/{id}"),
    ("POST", "/tasks"),
    ("GET", "/lists/{id}/tasks"),
    ("PUT", "/tasks/{id}"),
    ("DELETE", "/tasks/{id}"),
    ("POST", "/signout"),
];

#[tokio::test]
async fn all_protected_operations_require_a_token() {
    let app = test_app().await;
    let id = uuid::Uuid::new_v4().to_string();

    for (method, pattern) in PROTECTED {
        let path = pattern.replace("{id}", &id);
        let response = request_with_authorization(&app, method, &path, "", None).await;

        assert_eq!(
            response.status(),
            StatusCode::UNAUTHORIZED,
            "{method} {path}"
        );
        assert_eq!(response.headers()[WWW_AUTHENTICATE], "Bearer");
        assert_eq!(json_body(response).await["code"], "unauthorized");
    }
}

#[tokio::test]
async fn rejects_invalid_expired_and_untrusted_tokens() {
    let app = test_app().await;
    let id = TEST_USER_ID;
    let sid = TEST_SESSION_ID.to_string();
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();
    let future = now + 900;
    let jti = uuid::Uuid::new_v4().to_string();

    let signed = |algorithm, secret: &[u8], claims: Value| {
        let token = encode(
            &Header::new(algorithm),
            &claims,
            &EncodingKey::from_secret(secret),
        )
        .unwrap();
        format!("Bearer {token}")
    };

    let key = TEST_JWT_SECRET.as_bytes();
    for authorization in [
        "Basic dXNlcjpwYXNz".to_string(),
        "Bearer malformed".to_string(),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": id, "exp": now, "jti": jti, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": "not-a-uuid", "exp": future, "jti": jti, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"exp": future, "jti": jti, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": id, "jti": jti, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": id, "exp": future, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": id, "exp": future, "jti": "inválido", "sid": sid}),
        ),
        signed(
            Algorithm::HS384,
            key,
            json!({"sub": id, "exp": future, "jti": jti, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            b"another-test-signing-key-32-bytes",
            json!({"sub": id, "exp": future, "jti": jti, "sid": sid}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": id, "exp": future, "jti": jti, "sid": "inválido"}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": id, "exp": future, "jti": jti, "sid": uuid::Uuid::new_v4().to_string()}),
        ),
        signed(
            Algorithm::HS256,
            key,
            json!({"sub": uuid::Uuid::new_v4().to_string(), "exp": future, "jti": jti, "sid": sid}),
        ),
    ] {
        let response =
            request_with_authorization(&app, "GET", "/lists", "", Some(&authorization)).await;
        assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
    }
}

#[tokio::test]
async fn signin_token_can_create_a_list_and_a_task() {
    let app = test_app().await;
    let authorization = register_bearer(&app, "maria@example.com").await;

    let response = request_with_authorization(
        &app,
        "POST",
        "/lists",
        r#"{"name":"Escola"}"#,
        Some(&authorization),
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let list = json_body(response).await;
    let task = json!({"list_id": list["id"], "name": "Estudar"}).to_string();

    let response =
        request_with_authorization(&app, "POST", "/tasks", &task, Some(&authorization)).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    assert_eq!(json_body(response).await["list_id"], list["id"]);
}

#[tokio::test]
async fn openapi_requires_bearer_only_on_protected_operations() {
    let app = test_app().await;
    let response = request_with_authorization(&app, "GET", "/openapi.json", "", None).await;
    assert_eq!(response.status(), StatusCode::OK);
    let document = json_body(response).await;
    let scheme = &document["components"]["securitySchemes"]["bearer_auth"];
    assert_eq!(scheme["type"], "http");
    assert_eq!(scheme["scheme"], "bearer");

    for (method, path) in PROTECTED {
        let operation = &document["paths"][path][method.to_ascii_lowercase()];
        assert_eq!(operation["security"], json!([{"bearer_auth": []}]));
        assert_eq!(
            operation["responses"]["401"]["content"]["application/json"]["schema"]["$ref"],
            "#/components/schemas/ErrorResponse"
        );
    }

    for path in ["/signup", "/signin"] {
        let operation = &document["paths"][path]["post"];
        assert!(operation.is_object());
        assert!(operation.get("security").is_none());
    }
}
