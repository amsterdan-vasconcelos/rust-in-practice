use axum::{Json, extract::State};
use serde::Deserialize;

use crate::features::task::infra::http::task_response::TaskResponse;
use crate::{
    app_state::AppState,
    features::task::{
        app::usecases::update_task::UpdateTaskCommand,
        domain::{task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
    },
    infra::http::{
        error::ApiError,
        json::{ApiJson, IntoCommand},
        path::ApiPath,
    },
};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct UpdateTaskRequest {
    name: String,
    /// Ausente ou null remove a descrição existente.
    description: Option<String>,
}

impl IntoCommand for UpdateTaskRequest {
    type Command = UpdateTaskCommand;

    fn into_command(self) -> Result<Self::Command, ApiError> {
        Ok(UpdateTaskCommand {
            name: TaskName::try_from(self.name)?,
            description: self
                .description
                .map(TaskDescription::try_from)
                .transpose()?,
        })
    }
}

pub async fn update_task(
    State(state): State<AppState>,
    ApiPath(id): ApiPath<TaskId>,
    ApiJson(command): ApiJson<UpdateTaskRequest>,
) -> Result<Json<TaskResponse>, ApiError> {
    let task = state
        .tasks
        .update
        .execute(id, command)
        .await?
        .ok_or_else(|| ApiError::NotFound("tarefa não encontrada".to_string()))?;

    Ok(Json(task.into()))
}
