use std::sync::Arc;

use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
};
use serde::Deserialize;

use crate::features::task::{
    domain::task::{validate_description, validate_name},
    infra::{http::axum::task_response::TaskResponse, services::TaskServices},
};

#[derive(Deserialize)]
pub struct UpdateTaskRequest {
    name: String,
    description: Option<String>,
}

pub async fn update_task(
    State(services): State<Arc<TaskServices>>,
    Path(id): Path<String>,
    Json(request): Json<UpdateTaskRequest>,
) -> Result<Json<TaskResponse>, (StatusCode, String)> {
    let name = validate_name(request.name).map_err(|message| (StatusCode::BAD_REQUEST, message))?;

    let description = match request.description {
        Some(text) => {
            Some(validate_description(text).map_err(|message| (StatusCode::BAD_REQUEST, message))?)
        }
        None => None,
    };

    let task = services
        .update
        .execute(id, name, description)
        .await
        .map_err(|_| {
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                "não foi possível atualizar a tarefa".to_string(),
            )
        })?
        .ok_or((StatusCode::NOT_FOUND, "tarefa não encontrada".to_string()))?;

    Ok(Json(task.into()))
}
