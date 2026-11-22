use crate::{
    app_state::AppState,
    features::list::{domain::list_id::ListId, infra::http::list_response::ListResponse},
    features::user::domain::user_id::UserId,
    infra::http::{
        error::{ApiError, ErrorResponse},
        path::ApiPath,
    },
};

use axum::{Extension, Json, extract::State};

#[utoipa::path(
    get,
    path = "/lists/{id}",
    operation_id = "getList",
    tag = "lists",
    params(("id" = String, Path, format = "uuid", description = "UUID da lista")),
    responses(
        (status = 200, description = "Lista encontrada", body = ListResponse),
        (status = 400, description = "Host ou ID inválido", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 404, description = "Lista não encontrada", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse),
    )
)]
pub async fn get_list(
    State(state): State<AppState>,
    Extension(owner_id): Extension<UserId>,
    ApiPath(id): ApiPath<ListId>,
) -> Result<Json<ListResponse>, ApiError> {
    let list = state
        .lists
        .get
        .execute(owner_id, id)
        .await?
        .ok_or_else(|| ApiError::NotFound("lista não encontrada".to_string()))?;

    Ok(Json(list.into()))
}
