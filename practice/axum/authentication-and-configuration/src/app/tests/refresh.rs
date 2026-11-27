use std::{
    sync::Arc,
    time::{SystemTime, UNIX_EPOCH},
};

use axum::http::{StatusCode, header::CACHE_CONTROL};
use serde_json::json;
use sha2::{Digest, Sha256};
use toasty::{schema::Load, sql};
use tokio::sync::Barrier;

use crate::app::tests::support::{
    json_body, register_session, renew, request_with_authorization, test_app,
};
use crate::{
    app::router::build_app,
    config::http::{HttpConfig, TEST_JWT_SECRET},
    features::user::infra::jwt::JwtIssuer,
    infra::database::turso::{connect, open_database},
};

#[tokio::test]
async fn renews_after_access_token_expires_and_rotates_the_refresh_token() {
    let app = test_app().await;
    let tokens = register_session(&app, "alice@example.test").await;
    let access_token = tokens["access_token"].as_str().unwrap();
    let refresh_token = tokens["refresh_token"].as_str().unwrap();

    let response = request_with_authorization(
        &app,
        "POST",
        "/lists",
        r#"{"name":"Escola"}"#,
        Some(&format!("Bearer {access_token}")),
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let list = json_body(response).await;

    let jwt = JwtIssuer::new(TEST_JWT_SECRET.as_bytes());
    let issued = jwt.verify(access_token).unwrap();
    let expired = jwt
        .issue(issued.user_id, issued.session_id, issued.expires_at - 901)
        .unwrap();
    let response = request_with_authorization(
        &app,
        "GET",
        "/lists",
        "",
        Some(&format!("Bearer {expired}")),
    )
    .await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);

    let response = renew(&app, refresh_token).await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(response.headers()[CACHE_CONTROL], "no-store");
    let new_tokens = json_body(response).await;
    let new_access = new_tokens["access_token"].as_str().unwrap();
    let new_refresh = new_tokens["refresh_token"].as_str().unwrap();
    assert_ne!(new_access, access_token);
    assert_ne!(new_refresh, refresh_token);
    assert_eq!(
        jwt.verify(new_access).unwrap().session_id,
        issued.session_id
    );
    assert_eq!(
        renew(&app, refresh_token).await.status(),
        StatusCode::UNAUTHORIZED
    );

    let response = request_with_authorization(
        &app,
        "GET",
        "/lists",
        "",
        Some(&format!("Bearer {new_access}")),
    )
    .await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await["items"], json!([list]));
    assert_eq!(renew(&app, new_refresh).await.status(), StatusCode::OK);
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn concurrent_refresh_requests_can_consume_the_token_only_once() {
    let app = test_app().await;
    let tokens = register_session(&app, "alice@example.test").await;
    let refresh = tokens["refresh_token"].as_str().unwrap();

    let barrier = Arc::new(Barrier::new(2));
    let request = || {
        let app = app.clone();
        let refresh = refresh.to_owned();
        let barrier = barrier.clone();

        tokio::spawn(async move {
            barrier.wait().await;
            renew(&app, &refresh).await
        })
    };
    let (first, second) = tokio::join!(request(), request());
    let (first, second) = (first.unwrap(), second.unwrap());
    let (success, rejected) = if first.status() == StatusCode::OK {
        (first, second)
    } else {
        (second, first)
    };
    assert_eq!(success.status(), StatusCode::OK);
    assert_eq!(rejected.status(), StatusCode::UNAUTHORIZED);

    let new_tokens = json_body(success).await;
    assert_eq!(
        renew(&app, new_tokens["refresh_token"].as_str().unwrap())
            .await
            .status(),
        StatusCode::OK
    );
}

#[tokio::test]
async fn persists_only_the_hash_and_keeps_the_original_session_deadline() {
    let pool = open_database(":memory:").await.unwrap();
    let app = build_app(pool.clone(), HttpConfig::default());
    let tokens = register_session(&app, "alice@example.test").await;
    let refresh = tokens["refresh_token"].as_str().unwrap();

    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();
    let mut connection = connect(&pool).await.unwrap();
    {
        let rows = sql::query("SELECT token_hash FROM refresh_sessions")
            .exec(&mut connection)
            .await
            .unwrap();
        let row = rows.first().unwrap().as_record_unwrap();
        let stored_hash = row[0].as_str().unwrap();
        assert_eq!(
            stored_hash,
            format!("{:x}", Sha256::digest(refresh.as_bytes()))
        );
        assert_ne!(stored_hash, refresh);
    }
    let deadline = now + 60;
    sql::statement("UPDATE refresh_sessions SET expires_at = ?1")
        .bind(deadline)
        .exec(&mut connection)
        .await
        .unwrap();

    let response = renew(&app, refresh).await;
    assert_eq!(response.status(), StatusCode::OK);
    let rotated = json_body(response).await;
    let access = rotated["access_token"].as_str().unwrap();
    let refresh = rotated["refresh_token"].as_str().unwrap();
    let token = JwtIssuer::new(TEST_JWT_SECRET.as_bytes())
        .verify(access)
        .unwrap();
    assert_eq!(token.expires_at, deadline);
    assert_eq!(rotated["expires_in"], rotated["refresh_expires_in"]);
    {
        let rows = sql::query("SELECT expires_at, token_hash FROM refresh_sessions")
            .exec(&mut connection)
            .await
            .unwrap();
        let row = rows.into_iter().next().unwrap();
        let (expires_at, stored_hash) = <(i64, String)>::load(row).unwrap();
        assert_eq!(expires_at, deadline as i64);
        assert_eq!(
            stored_hash,
            format!("{:x}", Sha256::digest(refresh.as_bytes()))
        );
    }

    sql::statement("UPDATE refresh_sessions SET expires_at = 0")
        .exec(&mut connection)
        .await
        .unwrap();
    assert_eq!(
        renew(&app, refresh).await.status(),
        StatusCode::UNAUTHORIZED
    );
    let response =
        request_with_authorization(&app, "GET", "/lists", "", Some(&format!("Bearer {access}")))
            .await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn rolls_back_refresh_rotation_when_the_persisted_session_id_is_invalid() {
    let pool = open_database(":memory:").await.unwrap();
    let app = build_app(pool.clone(), HttpConfig::default());
    let tokens = register_session(&app, "alice@example.test").await;
    let refresh = tokens["refresh_token"].as_str().unwrap();
    let access = tokens["access_token"].as_str().unwrap();
    let original_session_id = JwtIssuer::new(TEST_JWT_SECRET.as_bytes())
        .verify(access)
        .unwrap()
        .session_id
        .to_string();
    let mut connection = connect(&pool).await.unwrap();
    let invalid_session_id = "sessao-invalida";
    let update_id = "UPDATE refresh_sessions SET id = ?1 WHERE id = ?2";

    sql::statement(update_id)
        .bind(invalid_session_id)
        .bind(original_session_id.as_str())
        .exec(&mut connection)
        .await
        .unwrap();

    assert_eq!(
        renew(&app, refresh).await.status(),
        StatusCode::INTERNAL_SERVER_ERROR
    );

    let rows = sql::query("SELECT token_hash FROM refresh_sessions WHERE id = ?1")
        .bind(invalid_session_id)
        .exec(&mut connection)
        .await
        .unwrap();
    let stored_hash = rows[0].as_record_unwrap()[0].as_str().unwrap();
    assert_eq!(
        stored_hash,
        format!("{:x}", Sha256::digest(refresh.as_bytes()))
    );

    sql::statement(update_id)
        .bind(original_session_id.as_str())
        .bind(invalid_session_id)
        .exec(&mut connection)
        .await
        .unwrap();

    assert_eq!(renew(&app, refresh).await.status(), StatusCode::OK);
}

#[tokio::test]
async fn rejects_invalid_refresh_credentials_and_keeps_tokens_in_their_own_roles() {
    let app = test_app().await;
    let tokens = register_session(&app, "alice@example.test").await;
    let access = tokens["access_token"].as_str().unwrap();
    let refresh = tokens["refresh_token"].as_str().unwrap();
    let unknown = "0".repeat(64);

    for value in [access, "", "malformado", &unknown] {
        let response = renew(&app, value).await;
        assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
        assert_eq!(json_body(response).await["code"], "unauthorized");
    }
    let response = request_with_authorization(
        &app,
        "GET",
        "/lists",
        "",
        Some(&format!("Bearer {refresh}")),
    )
    .await;
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn openapi_documents_refresh_without_an_access_token_requirement() {
    let app = test_app().await;
    let response = request_with_authorization(&app, "GET", "/openapi.json", "", None).await;
    assert_eq!(response.status(), StatusCode::OK);
    let document = json_body(response).await;
    let operation = &document["paths"]["/refresh"]["post"];
    assert_eq!(operation["operationId"], "refresh");
    assert!(operation.get("security").is_none());
    assert_eq!(
        operation["requestBody"]["content"]["application/json"]["schema"]["$ref"],
        "#/components/schemas/RefreshRequest"
    );
    for (status, schema) in [("200", "TokenResponse"), ("401", "ErrorResponse")] {
        assert_eq!(
            operation["responses"][status]["content"]["application/json"]["schema"]["$ref"],
            format!("#/components/schemas/{schema}")
        );
    }

    let schemas = &document["components"]["schemas"];
    assert_eq!(
        schemas["RefreshRequest"]["properties"]["refresh_token"]["writeOnly"],
        true
    );
    assert!(
        schemas["TokenResponse"]["properties"]
            .get("refresh_token")
            .is_some()
    );
}
