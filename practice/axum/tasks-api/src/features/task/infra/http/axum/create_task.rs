use std::sync::Arc;

use axum::{Json, extract::State, http::StatusCode};
use serde::Deserialize;

use crate::features::task::{
    domain::task::{validate_description, validate_name},
    infra::{http::axum::task_response::TaskResponse, services::TaskServices},
};

#[derive(Deserialize)]
pub struct CreateTaskRequest {
    name: String,
    description: Option<String>,
}

pub async fn create_task(
    State(services): State<Arc<TaskServices>>,
    Json(request): Json<CreateTaskRequest>,
) -> Result<(StatusCode, Json<TaskResponse>), (StatusCode, String)> {
    let name = validate_name(request.name).map_err(|message| (StatusCode::BAD_REQUEST, message))?;

    let description = match request.description {
        Some(text) => {
            Some(validate_description(text).map_err(|message| (StatusCode::BAD_REQUEST, message))?)
        }
        None => None,
    };

    let task = services
        .create
        .execute(name, description)
        .await
        .map_err(|_| {
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                "não foi possível criar a tarefa".to_string(),
            )
        })?;

    Ok((StatusCode::CREATED, Json(task.into())))
}
