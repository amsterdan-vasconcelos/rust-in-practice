use sqlx::SqlitePool;

use crate::{
    app_state::AppState,
    config::http::{BODY_SIZE_LIMIT, BODY_TIMEOUT, HttpConfig},
    features::{
        list::infra::http::routes as list_routes,
        task::infra::http::routes as task_routes,
        user::infra::{http::routes as user_routes, jwt::JwtIssuer},
    },
    infra::http::{
        authentication::require_user,
        concurrency::{self, RequestLimit},
        fallback, hosts, trace,
    },
};
use axum::{Extension, Json, Router, extract::DefaultBodyLimit, middleware, routing::get};
use tower::ServiceBuilder;
use tower_http::timeout::RequestBodyDeadlineLayer;

use utoipa::openapi::{
    Content, Ref,
    response::ResponseBuilder,
    security::{HttpAuthScheme, HttpBuilder, SecurityRequirement, SecurityScheme},
};
use utoipa_axum::router::OpenApiRouter;

pub fn build_app(pool: SqlitePool, config: HttpConfig) -> Router {
    let jwt = JwtIssuer::new(config.jwt_secret.as_bytes());

    let state = AppState::new(pool, jwt);
    let (app, openapi): (Router, _) = documented_router()
        .layer(Extension(state.sessions.clone()))
        .with_state(state)
        .split_for_parts();

    // ServiceBuilder segue a ordem de entrada. A resposta percorre o caminho inverso.
    let middleware = ServiceBuilder::new()
        .layer(trace::layer())
        .layer(middleware::from_fn_with_state(
            config.hosts,
            hosts::validate,
        ))
        .layer(config.cors.into_layer())
        .layer(middleware::from_fn_with_state(
            RequestLimit::default(),
            concurrency::limit,
        ))
        .layer(RequestBodyDeadlineLayer::new(BODY_TIMEOUT))
        .layer(DefaultBodyLimit::max(BODY_SIZE_LIMIT));

    app.route(
        "/openapi.json",
        get(move || {
            let openapi = openapi.clone();
            async move { Json(openapi) }
        }),
    )
    .fallback(fallback::not_found)
    .method_not_allowed_fallback(fallback::method_not_allowed)
    .layer(middleware)
}

pub fn documented_router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new()
        .route("/health", get(health))
        .merge(user_routes::router())
        .merge(protected_routes())
}

fn protected_routes() -> OpenApiRouter<AppState> {
    let mut router = list_routes::router()
        .merge(task_routes::router())
        .merge(user_routes::protected_router());
    let document = router.get_openapi_mut();

    document
        .components
        .get_or_insert_with(Default::default)
        .add_security_scheme(
            "bearer_auth",
            SecurityScheme::Http(
                HttpBuilder::new()
                    .scheme(HttpAuthScheme::Bearer)
                    .bearer_format("JWT")
                    .build(),
            ),
        );

    let unauthorized = ResponseBuilder::new()
        .description("Token de acesso ausente, inválido ou revogado")
        .content(
            "application/json",
            Content::new(Some(Ref::from_schema_name("ErrorResponse"))),
        )
        .build();

    for path in document.paths.paths.values_mut() {
        for operation in [
            &mut path.get,
            &mut path.post,
            &mut path.put,
            &mut path.delete,
        ]
        .into_iter()
        .flatten()
        {
            operation.security = Some(vec![SecurityRequirement::new(
                "bearer_auth",
                [] as [&str; 0],
            )]);
            operation
                .responses
                .responses
                .insert("401".to_string(), unauthorized.clone().into());
        }
    }

    router.route_layer(middleware::from_fn(require_user))
}

async fn health() -> &'static str {
    "API funcionando"
}
