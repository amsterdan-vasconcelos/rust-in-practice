use toasty::sql;

use axum::http::StatusCode;
use serde_json::json;

use crate::app::tests::support::{default_page, json_body, request, test_app_with_connection};

#[tokio::test]
async fn creates_and_persists_list_with_trimmed_name_and_uuid() {
    let (app, mut connection) = test_app_with_connection().await;
    let response = request(&app, "POST", "/lists", r#"{"name":"  Compras  "}"#).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let created = json_body(response).await;
    let id = created["id"]
        .as_str()
        .expect("a lista deveria ter um ID textual");
    uuid::Uuid::parse_str(id).expect("o ID retornado deveria ser um UUID válido");
    assert_eq!(created["name"], "Compras");

    let rows = sql::query("SELECT name FROM lists WHERE id = ?1")
        .bind(id)
        .exec(&mut connection)
        .await
        .expect("a consulta deveria funcionar");
    let row = rows
        .first()
        .expect("a lista criada deveria existir")
        .as_record_unwrap();
    assert_eq!(
        row[0].as_str().expect("o nome deveria ser texto"),
        "Compras"
    );
    assert_eq!(rows.len(), 1);
}

#[tokio::test]
async fn invalid_requests_return_json_errors_without_creating_lists() {
    let (app, mut connection) = test_app_with_connection().await;
    for (body, expected_status, expected_code) in [
        (
            r#"{"name":"   "}"#,
            StatusCode::BAD_REQUEST,
            "invalid_request",
        ),
        (r#"{"name":"#, StatusCode::BAD_REQUEST, "invalid_json"),
        (r#"{}"#, StatusCode::UNPROCESSABLE_ENTITY, "invalid_json"),
        (
            r#"{"name":123}"#,
            StatusCode::UNPROCESSABLE_ENTITY,
            "invalid_json",
        ),
        (
            r#"{"name":"Compras","extra":true}"#,
            StatusCode::UNPROCESSABLE_ENTITY,
            "invalid_json",
        ),
    ] {
        let response = request(&app, "POST", "/lists", body).await;
        assert_eq!(response.status(), expected_status, "{body}");
        let error = json_body(response).await;
        assert_eq!(error["code"], expected_code, "{body}");
        assert!(error["message"].is_string(), "{body}");
    }

    let rows = sql::query("SELECT COUNT(*) FROM lists")
        .exec(&mut connection)
        .await
        .expect("a consulta deveria funcionar");
    assert_eq!(rows[0].as_record_unwrap()[0], toasty::stmt::Value::I64(0));

    let response = request(&app, "GET", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([])));
}
