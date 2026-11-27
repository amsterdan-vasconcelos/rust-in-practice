use axum::{
    Json,
    extract::{FromRequest, Request},
};
use serde::de::DeserializeOwned;

use crate::infra::http::error::ApiError;

pub struct ApiJson<T: IntoCommand>(pub T::Command);

pub trait IntoCommand {
    type Command;

    fn into_command(self) -> Result<Self::Command, ApiError>;
}

impl<S, T> FromRequest<S> for ApiJson<T>
where
    S: Send + Sync,
    T: DeserializeOwned + IntoCommand,
{
    type Rejection = ApiError;

    async fn from_request(request: Request, state: &S) -> Result<Self, Self::Rejection> {
        let Json(value) = Json::<T>::from_request(request, state).await?;
        Ok(Self(value.into_command()?))
    }
}

#[cfg(test)]
mod tests {
    use crate::infra::http::error::ApiError;
    use crate::infra::http::json::{ApiJson, IntoCommand};
    use axum::{
        body::Body,
        extract::{FromRequest, Request},
        http::StatusCode,
    };
    use serde::Deserialize;

    #[derive(Deserialize)]
    struct ExampleRequest {
        name: String,
    }

    impl IntoCommand for ExampleRequest {
        type Command = String;

        fn into_command(self) -> Result<Self::Command, ApiError> {
            let name = self.name.trim();
            if name.is_empty() {
                return Err(ApiError::BadRequest("nome obrigatório".to_string()));
            }
            Ok(name.to_string())
        }
    }

    async fn extract(body: &str, content_type: &str) -> Result<ApiJson<ExampleRequest>, ApiError> {
        let request = Request::builder()
            .header("content-type", content_type)
            .body(Body::from(body.to_owned()))
            .unwrap();
        ApiJson::<ExampleRequest>::from_request(request, &()).await
    }

    #[tokio::test]
    async fn returns_converted_command_from_valid_json() {
        let ApiJson(name) = extract(r#"{"name":"  Exemplo  "}"#, "application/json")
            .await
            .unwrap();
        assert_eq!(name, "Exemplo");
    }

    #[tokio::test]
    async fn preserves_command_validation_error() {
        let result = extract(r#"{"name":"   "}"#, "application/json").await;
        assert!(
            matches!(result, Err(ApiError::BadRequest(message)) if message == "nome obrigatório")
        );
    }

    #[tokio::test]
    async fn preserves_json_rejection_statuses() {
        for (body, content_type, expected_status) in [
            (r#"{"name":"#, "application/json", StatusCode::BAD_REQUEST),
            ("{}", "application/json", StatusCode::UNPROCESSABLE_ENTITY),
            (
                r#"{"name":"Exemplo"}"#,
                "text/plain",
                StatusCode::UNSUPPORTED_MEDIA_TYPE,
            ),
        ] {
            let result = extract(body, content_type).await;
            assert!(
                matches!(result, Err(ApiError::InvalidJson { status, .. }) if status == expected_status),
                "status incorreto para {content_type}: {body}"
            );
        }
    }
}
