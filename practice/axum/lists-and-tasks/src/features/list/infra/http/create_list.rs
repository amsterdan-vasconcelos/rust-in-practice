use crate::features::list::infra::http::list_response::ListResponse;
use crate::{
    app_state::AppState,
    features::list::domain::list_name::ListName,
    infra::http::{
        error::ApiError,
        json::{ApiJson, IntoCommand},
    },
};

use axum::{Json, extract::State, http::StatusCode};
use serde::Deserialize;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateListRequest {
    name: String,
}

impl IntoCommand for CreateListRequest {
    type Command = ListName;

    fn into_command(self) -> Result<ListName, ApiError> {
        Ok(ListName::try_from(self.name)?)
    }
}

pub async fn create_list(
    State(state): State<AppState>,
    ApiJson(name): ApiJson<CreateListRequest>,
) -> Result<(StatusCode, Json<ListResponse>), ApiError> {
    let list = state.lists.create.execute(name).await?;

    Ok((StatusCode::CREATED, Json(list.into())))
}

#[cfg(test)]
mod tests {
    use crate::features::list::infra::http::create_list::*;
    use axum::{body::Body, extract::FromRequest, http::Request};

    #[tokio::test]
    async fn validates_list_name_during_extraction() {
        let request = Request::builder()
            .header("content-type", "application/json")
            .body(Body::from(r#"{"name":"   "}"#))
            .expect("a requisição de teste deveria ser construída");

        let result = ApiJson::<CreateListRequest>::from_request(request, &()).await;
        assert!(matches!(result, Err(ApiError::BadRequest(_))));
    }
}
