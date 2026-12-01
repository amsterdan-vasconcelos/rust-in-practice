use std::time::{SystemTime, UNIX_EPOCH};

use axum::http::{StatusCode, header::WWW_AUTHENTICATE};
use jsonwebtoken::{Algorithm, EncodingKey, Header, encode};
use serde_json::json;
use uuid::Uuid;

use crate::{
    app::{
        router::build_app,
        tests::support::{
            json_body, register_session, renew, request_with_authorization, signin_session,
            test_app,
        },
    },
    config::http::{HttpConfig, TEST_JWT_SECRET},
    features::user::domain::user_id::TEST_USER_ID,
    infra::database::sqlite::open_database,
};

#[tokio::test]
async fn signout_revokes_the_session_even_after_reopening_the_database() {
    let directory = tempfile::tempdir().unwrap();
    let database = directory.path().join("signout.db");
    let path = database.to_str().unwrap();
    let app = build_app(open_database(path).await.unwrap(), HttpConfig::default());
    let email = "alice@example.test";
    let first = register_session(&app, email).await;
    let other_login = signin_session(&app, email).await;
    drop(app);

    let app = build_app(open_database(path).await.unwrap(), HttpConfig::default());
    let response = renew(&app, first["refresh_token"].as_str().unwrap()).await;
    assert_eq!(response.status(), StatusCode::OK);
    let rotated = json_body(response).await;
    let first_access = format!("Bearer {}", first["access_token"].as_str().unwrap());
    let rotated_access = format!("Bearer {}", rotated["access_token"].as_str().unwrap());

    let response =
        request_with_authorization(&app, "POST", "/signout", "", Some(&first_access)).await;
    assert_eq!(response.status(), StatusCode::NO_CONTENT);
    drop(app);

    let app = build_app(open_database(path).await.unwrap(), HttpConfig::default());
    for token in [&first_access, &rotated_access] {
        let response = request_with_authorization(&app, "GET", "/lists", "", Some(token)).await;
        assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
        assert_eq!(response.headers()[WWW_AUTHENTICATE], "Bearer");
    }
    let response = renew(&app, rotated["refresh_token"].as_str().unwrap()).await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);

    let other_access = format!("Bearer {}", other_login["access_token"].as_str().unwrap());
    let response = request_with_authorization(&app, "GET", "/lists", "", Some(&other_access)).await;
    assert_eq!(response.status(), StatusCode::OK);
    let response = renew(&app, other_login["refresh_token"].as_str().unwrap()).await;
    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn signed_token_without_a_session_id_is_rejected() {
    let app = test_app().await;
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();
    let claims = json!({
        "sub": TEST_USER_ID,
        "exp": now + 900,
        "jti": Uuid::new_v4().to_string(),
    });
    let token = encode(
        &Header::new(Algorithm::HS256),
        &claims,
        &EncodingKey::from_secret(TEST_JWT_SECRET.as_bytes()),
    )
    .unwrap();
    let bearer = format!("Bearer {token}");

    for (method, path) in [("GET", "/lists"), ("POST", "/signout")] {
        let response = request_with_authorization(&app, method, path, "", Some(&bearer)).await;
        assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
        assert_eq!(response.headers()[WWW_AUTHENTICATE], "Bearer");
    }
}
