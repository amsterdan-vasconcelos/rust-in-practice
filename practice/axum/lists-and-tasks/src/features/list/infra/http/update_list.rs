use crate::{
    app_state::AppState,
    features::list::domain::{list_id::ListId, list_name::ListName},
    infra::http::{
        error::ApiError,
        json::{ApiJson, IntoCommand},
        path::ApiPath,
    },
};

use axum::{Json, extract::State};
use serde::Deserialize;

use crate::features::list::infra::http::list_response::ListResponse;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct UpdateListRequest {
    name: String,
}

impl IntoCommand for UpdateListRequest {
    type Command = ListName;

    fn into_command(self) -> Result<ListName, ApiError> {
        Ok(ListName::try_from(self.name)?)
    }
}

pub async fn update_list(
    State(state): State<AppState>,
    ApiPath(id): ApiPath<ListId>,
    ApiJson(name): ApiJson<UpdateListRequest>,
) -> Result<Json<ListResponse>, ApiError> {
    let list = state
        .lists
        .update
        .execute(id, name)
        .await?
        .ok_or_else(|| ApiError::NotFound("lista não encontrada".to_string()))?;

    Ok(Json(list.into()))
}
