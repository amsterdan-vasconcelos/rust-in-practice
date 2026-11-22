use crate::app::tests::support::{
    create_list_id, create_task, default_page, json_body, request, test_app,
};
use axum::{body::to_bytes, http::StatusCode};
#[tokio::test]
async fn deletes_list_and_returns_not_found_afterwards() {
    let app = test_app().await;
    let response = request(&app, "POST", "/lists", r#"{"name":" Compras "}"#).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let created = json_body(response).await;
    let id = created["id"]
        .as_str()
        .expect("o ID retornado deveria ser uma string");
    uuid::Uuid::parse_str(id).expect("o ID retornado deveria ser um UUID válido");
    assert_eq!(created["name"], "Compras");
    let path = format!("/lists/{id}");

    let response = request(&app, "DELETE", &path, "").await;
    assert_eq!(response.status(), StatusCode::NO_CONTENT);
    assert!(
        to_bytes(response.into_body(), 1024)
            .await
            .expect("o corpo da resposta de exclusão deveria ser legível")
            .is_empty()
    );
    assert_eq!(
        request(&app, "GET", &path, "").await.status(),
        StatusCode::NOT_FOUND
    );
    assert_eq!(
        request(&app, "DELETE", &path, "").await.status(),
        StatusCode::NOT_FOUND
    );
}

#[tokio::test]
async fn deleting_list_removes_tasks_and_preserves_other_lists() {
    let app = test_app().await;
    let first = create_list_id(&app).await;
    let second = create_list_id(&app).await;
    let removed_task = create_task(&app, &first, "Estudar", None).await;
    let preserved_task = create_task(&app, &second, "Estudar", None).await;
    let response = request(&app, "DELETE", &format!("/lists/{first}"), "").await;
    assert_eq!(response.status(), StatusCode::NO_CONTENT);

    assert_eq!(
        request(&app, "GET", &format!("/lists/{first}"), "")
            .await
            .status(),
        StatusCode::NOT_FOUND
    );
    let id = removed_task["id"]
        .as_str()
        .expect("a tarefa deveria ter um ID textual");
    assert_eq!(
        request(&app, "DELETE", &format!("/tasks/{id}"), "")
            .await
            .status(),
        StatusCode::NOT_FOUND
    );
    assert_eq!(
        request(&app, "GET", &format!("/lists/{second}"), "")
            .await
            .status(),
        StatusCode::OK
    );

    let response = request(&app, "GET", &format!("/lists/{second}/tasks"), "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(
        json_body(response).await,
        default_page(serde_json::json!([preserved_task]))
    );
}
