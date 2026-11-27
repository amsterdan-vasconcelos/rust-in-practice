use axum::{Json, extract::State, http::StatusCode};
use serde::Deserialize;

use crate::features::task::infra::http::task_response::TaskResponse;
use crate::{
    app_state::AppState,
    features::{
        list::domain::list_id::ListId,
        task::{
            app::usecases::create_task::CreateTaskCommand,
            domain::{task_description::TaskDescription, task_name::TaskName},
        },
    },
    infra::http::{
        error::ApiError,
        json::{ApiJson, IntoCommand},
    },
};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateTaskRequest {
    list_id: String,
    name: String,
    description: Option<String>,
}

impl IntoCommand for CreateTaskRequest {
    type Command = CreateTaskCommand;

    fn into_command(self) -> Result<Self::Command, ApiError> {
        let Ok(list_id) = self.list_id.parse::<ListId>() else {
            return Err(ApiError::BadRequest("ID da lista inválido".to_string()));
        };

        Ok(CreateTaskCommand {
            list_id,
            name: TaskName::try_from(self.name)?,
            description: self
                .description
                .map(TaskDescription::try_from)
                .transpose()?,
        })
    }
}

pub async fn create_task(
    State(state): State<AppState>,
    ApiJson(command): ApiJson<CreateTaskRequest>,
) -> Result<(StatusCode, Json<TaskResponse>), ApiError> {
    let task = state.tasks.create.execute(command).await?;
    Ok((StatusCode::CREATED, Json(task.into())))
}
