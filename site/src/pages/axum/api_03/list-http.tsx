import { Card } from "~/components/ui/card"
import { Glossary } from "~/components/glossary/Glossary"
import { Code, CodeExample } from "~/components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "~/components/lesson/Lesson"
import { LessonLayout } from "~/components/lesson/LessonLayout"
import { LessonPagination } from "~/components/lesson/LessonPagination"
import { LessonReview } from "~/components/lesson/LessonReview"
import { usePageMetadata } from "~/usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Extrair a identidade das rotas de lista",
  "Registrar o CRUD de listas no grupo protegido"
]

const chapters = [
  { id: "crie-os-caminhos-desta-etapa", title: "1. Crie a pasta da feature HTTP" },
  { id: "declare-os-modulos", title: "2. Declare os módulos" },
  { id: "prepare-os-dtos-e-o-mapa-de-erros", title: "3. Prepare os DTOs e o mapa de erros" },
  { id: "ligue-cada-operacao-ao-usuario-autenticado", title: "4. Ligue cada operação ao usuário autenticado" },
  { id: "registre-as-rotas-protegidas", title: "5. Registre as rotas protegidas" },
  { id: "prepare-os-modulos-de-teste-do-router", title: "6. Prepare a pasta e os módulos de teste do router" },
  { id: "confira-o-crud-de-listas-pelo-router", title: "7. Confira o CRUD de listas pelo router" },
  { id: "experimente-com-e-sem-token", title: "8. Experimente com e sem token" },
  { id: "confira-a-etapa-antes-de-continuar", title: "9. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "10. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "11. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("list-http")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Podemos autenticar Lia. Agora ela precisa criar e consultar suas próprias listas. O ponto decisivo é obter o proprietário do contexto autenticado e passar esse valor adiante.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">A sessão chega ao CRUD de listas</p>
            <ol class="grid gap-1">
              <li>Use DTOs para separar o JSON do domínio.</li>
              <li>Passe o dono autenticado a cada operação.</li>
              <li>Confira o contrato com e sem token.</li>
            </ol>
          </Card>
          <Chapter {...chapters[0]}>
            <p>Na raiz do projeto, prepare a pasta dos DTOs, dos handlers e das rotas da feature.</p>
            <Code language="bash">{`mkdir -p src/features/list/infra/http
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Antes de preencher os arquivos, crie ou substitua integralmente as declarações na ordem abaixo. O compilador encontra os arquivos quando a etapa estiver completa.</p>
            <Subchapter title={<code>src/features/list/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>http</code>, <code>repositories</code>, <code>services</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/infra/mod.rs" checkpoint>{`pub mod http;
pub mod repositories;
pub mod services;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>http</code>, <code>repositories</code>, <code>services</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/http/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>error</code>, <code>create_list</code>, <code>delete_list</code>, <code>get_list</code>, <code>list_lists</code>, <code>list_response</code>, <code>update_list</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/infra/http/mod.rs">{`mod error;

pub mod create_list;
pub mod delete_list;
pub mod get_list;
pub mod list_lists;
pub mod list_response;
pub mod update_list;
`}</Code>
              <p>Declare os arquivos que recebem as entradas e montam as respostas da feature. O módulo <code>routes</code> entra depois dos handlers.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Transforme as listas em dados de resposta e trate erros de aplicação com os códigos HTTP correspondentes. O contrato do cliente precisa mostrar a lista sem depender do modelo interno do SQLite.</p>
            <Subchapter title={<code>src/features/list/infra/http/list_response.rs</code>}>
              <p>O JSON da API precisa ter um formato conhecido pelos clientes. Projete uma resposta com os campos públicos e a conversão a partir dos tipos usados internamente.</p>
              <Code language="rust" path="src/features/list/infra/http/list_response.rs" checkpoint>{`use serde::Serialize;

use crate::features::list::domain::list::List;

#[derive(Serialize, utoipa::ToSchema)]
pub struct ListResponse {
    #[schema(format = "uuid")]
    id: String,
    #[schema(max_length = 100)]
    name: String,
}

impl From<List> for ListResponse {
    fn from(list: List) -> Self {
        Self {
            id: list.id.to_string(),
            name: list.name.into_inner(),
        }
    }
}
`}</Code>
              <p>Converta os dados do domínio em campos usados no JSON. Serialize gera o corpo e ToSchema descreve sua estrutura no OpenAPI.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/http/error.rs</code>}>
              <p>Dê às falhas que vêm da aplicação um significado HTTP. Assim o status e o corpo seguem o mesmo formato nas rotas desta feature.</p>
              <Code language="rust" path="src/features/list/infra/http/error.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::ListRepositoryError, domain::list_name::ListNameError,
    },
    infra::http::error::ApiError,
};

impl From<ListNameError> for ApiError {
    fn from(error: ListNameError) -> Self {
        Self::BadRequest(error.to_string())
    }
}

impl From<ListRepositoryError> for ApiError {
    fn from(error: ListRepositoryError) -> Self {
        match error {
            ListRepositoryError::Busy(_) => Self::ServiceUnavailable(Box::new(error)),
            error => Self::Internal(Box::new(error)),
        }
    }
}
`}</Code>
              <p>Converta erros da dependência em erros desta camada. Observe a variante escolhida no match e o que fica disponível na causa, no status ou na mensagem de saída.</p>
            </Subchapter>
            <CodeExample language="text" title="A entidade e o JSON têm tarefas diferentes">{`List no domínio → ListResponse → JSON para o cliente
`}</CodeExample>
            <p>A conversão para o DTO controla a forma do ID e do nome na resposta. O contrato do repositório segue recebendo tipos do domínio.</p>
            <Glossary terms={["dto", "serde", "into_response", "openapi"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Comece pela criação e pelas consultas. Depois conecte alterações e exclusões. Repare que cada operação recebe o usuário do middleware, inclusive quando o ID do recurso vem na URL.</p>
            <Subchapter title={<code>src/features/list/infra/http/create_list.rs</code>}>
              <p>A requisição traz os dados de criação. Converta o corpo para os tipos esperados pelo caso de uso e escolha a resposta quando o recurso for criado.</p>
              <Code language="rust" path="src/features/list/infra/http/create_list.rs" checkpoint>{`use crate::{
    app_state::AppState,
    features::list::{domain::list_name::ListName, infra::http::list_response::ListResponse},
    features::user::domain::user_id::UserId,
    infra::http::{
        error::{ApiError, ErrorResponse},
        json::{ApiJson, IntoCommand},
    },
};

use axum::{Extension, Json, extract::State, http::StatusCode};
use serde::Deserialize;

#[derive(Deserialize, utoipa::ToSchema)]
#[serde(deny_unknown_fields)]
pub struct CreateListRequest {
    #[schema(max_length = 100)]
    name: String,
}

impl IntoCommand for CreateListRequest {
    type Command = ListName;

    fn into_command(self) -> Result<ListName, ApiError> {
        Ok(ListName::try_from(self.name)?)
    }
}

#[utoipa::path(
    post,
    path = "/lists",
    operation_id = "createList",
    tag = "lists",
    request_body = CreateListRequest,
    responses(
        (status = 201, description = "Lista criada", body = ListResponse),
        (status = 400, description = "Host ou nome inválido, ou JSON malformado", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 408, description = "Prazo de 10 segundos para receber o corpo excedido", body = ErrorResponse),
        (status = 413, description = "Corpo JSON acima de 64 KiB", body = ErrorResponse),
        (status = 415, description = "Content-Type incompatível", body = ErrorResponse),
        (status = 422, description = "JSON incompatível com o formato esperado", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse),
    )
)]
pub async fn create_list(
    State(state): State<AppState>,
    Extension(owner_id): Extension<UserId>,
    ApiJson(name): ApiJson<CreateListRequest>,
) -> Result<(StatusCode, Json<ListResponse>), ApiError> {
    let list = state.lists.create.execute(owner_id, name).await?;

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
`}</Code>
              <p>O teste <code>validates_list_name_during_extraction</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <CodeExample language="text" title="O dono vem da sessão">{`POST /lists com name=Estudos
Sessão verificada identifica Lia
CreateList grava Estudos com owner_id de Lia
`}</CodeExample>
            <p>O cliente escolhe o nome. A camada de autenticação fornece a identidade usada pelo handler.</p>
            <Subchapter title={<code>src/features/list/infra/http/get_list.rs</code>}>
              <p>O cliente usa um ID no caminho para pedir um recurso. O handler deve combinar esse parâmetro com a conta autenticada.</p>
              <Code language="rust" path="src/features/list/infra/http/get_list.rs" checkpoint>{`use crate::{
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
`}</Code>
              <p>O handler extrai os dados do pedido e recebe o UserId da requisição autenticada. Ele chama o serviço e transforma o resultado em resposta. O atributo utoipa documenta parâmetros, corpo e status.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/http/list_lists.rs</code>}>
              <p>Nesta rota, os parâmetros de consulta controlam a página. Entregue ao caso de uso o limite, o deslocamento e a identidade autenticada.</p>
              <Code language="rust" path="src/features/list/infra/http/list_lists.rs" checkpoint>{`use crate::{
    app_state::AppState,
    features::list::infra::http::list_response::ListResponse,
    features::user::domain::user_id::UserId,
    infra::http::{
        error::{ApiError, ErrorResponse},
        pagination::{ApiPagination, PageResponse, PaginationQuery},
    },
};

use axum::{Extension, Json, extract::State};

#[utoipa::path(
    get,
    path = "/lists",
    operation_id = "listLists",
    tag = "lists",
    params(PaginationQuery),
    responses(
        (status = 200, description = "Página de listas", body = PageResponse<ListResponse>),
        (status = 400, description = "Host ou paginação inválida", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse),
    )
)]
pub async fn list_lists(
    State(state): State<AppState>,
    Extension(owner_id): Extension<UserId>,
    ApiPagination(pagination): ApiPagination,
) -> Result<Json<PageResponse<ListResponse>>, ApiError> {
    let page = state.lists.list.execute(owner_id, pagination).await?;

    Ok(Json(PageResponse::from_page(page)))
}
`}</Code>
              <p>O handler extrai os dados do pedido e recebe o UserId da requisição autenticada. Ele chama o serviço e transforma o resultado em resposta. O atributo utoipa documenta parâmetros, corpo e status.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/http/update_list.rs</code>}>
              <p>A atualização recebe o ID no caminho e os campos novos no corpo. O handler precisa interpretar essas duas partes antes de chamar a aplicação.</p>
              <Code language="rust" path="src/features/list/infra/http/update_list.rs" checkpoint>{`use crate::{
    app_state::AppState,
    features::list::{
        domain::{list_id::ListId, list_name::ListName},
        infra::http::list_response::ListResponse,
    },
    features::user::domain::user_id::UserId,
    infra::http::{
        error::{ApiError, ErrorResponse},
        json::{ApiJson, IntoCommand},
        path::ApiPath,
    },
};

use axum::{Extension, Json, extract::State};
use serde::Deserialize;

#[derive(Deserialize, utoipa::ToSchema)]
#[serde(deny_unknown_fields)]
pub struct UpdateListRequest {
    #[schema(max_length = 100)]
    name: String,
}

impl IntoCommand for UpdateListRequest {
    type Command = ListName;

    fn into_command(self) -> Result<ListName, ApiError> {
        Ok(ListName::try_from(self.name)?)
    }
}

#[utoipa::path(
    put,
    path = "/lists/{id}",
    operation_id = "updateList",
    tag = "lists",
    params(("id" = String, Path, format = "uuid", description = "UUID da lista")),
    request_body = UpdateListRequest,
    responses(
        (status = 200, description = "Lista atualizada", body = ListResponse),
        (status = 400, description = "Host, ID, nome ou JSON inválido", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 404, description = "Lista não encontrada", body = ErrorResponse),
        (status = 408, description = "Prazo de 10 segundos para receber o corpo excedido", body = ErrorResponse),
        (status = 413, description = "Corpo JSON acima de 64 KiB", body = ErrorResponse),
        (status = 415, description = "Content-Type incompatível", body = ErrorResponse),
        (status = 422, description = "JSON incompatível com o formato esperado", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse),
    )
)]
pub async fn update_list(
    State(state): State<AppState>,
    Extension(owner_id): Extension<UserId>,
    ApiPath(id): ApiPath<ListId>,
    ApiJson(name): ApiJson<UpdateListRequest>,
) -> Result<Json<ListResponse>, ApiError> {
    let list = state
        .lists
        .update
        .execute(owner_id, id, name)
        .await?
        .ok_or_else(|| ApiError::NotFound("lista não encontrada".to_string()))?;

    Ok(Json(list.into()))
}
`}</Code>
              <p>O handler extrai os dados do pedido e recebe o UserId da requisição autenticada. Ele chama o serviço e transforma o resultado em resposta. O atributo utoipa documenta parâmetros, corpo e status.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/http/delete_list.rs</code>}>
              <p>O handler que exclui recebe o ID e a identidade autenticada. Converta o resultado da aplicação em uma resposta sem corpo ou no erro correspondente.</p>
              <Code language="rust" path="src/features/list/infra/http/delete_list.rs" checkpoint>{`use crate::{
    app_state::AppState,
    features::list::{
        app::interfaces::list_repository::DeleteListOutcome, domain::list_id::ListId,
    },
    features::user::domain::user_id::UserId,
    infra::http::{
        error::{ApiError, ErrorResponse},
        path::ApiPath,
    },
};

use axum::{Extension, extract::State, http::StatusCode};

#[utoipa::path(
    delete,
    path = "/lists/{id}",
    operation_id = "deleteList",
    tag = "lists",
    params(("id" = String, Path, format = "uuid", description = "UUID da lista")),
    responses(
        (status = 204, description = "Lista excluída"),
        (status = 400, description = "Host ou ID inválido", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 404, description = "Lista não encontrada", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse),
    )
)]
pub async fn delete_list(
    State(state): State<AppState>,
    Extension(owner_id): Extension<UserId>,
    ApiPath(id): ApiPath<ListId>,
) -> Result<StatusCode, ApiError> {
    let outcome = state.lists.delete.execute(owner_id, id).await?;

    match outcome {
        DeleteListOutcome::Deleted => Ok(StatusCode::NO_CONTENT),
        DeleteListOutcome::NotFound => Err(ApiError::NotFound("lista não encontrada".to_string())),
    }
}
`}</Code>
              <p>O handler extrai os dados do pedido e recebe o UserId da requisição autenticada. Ele chama o serviço e transforma o resultado em resposta. O atributo utoipa documenta parâmetros, corpo e status.</p>
            </Subchapter>
            <Glossary terms={["state", "extractors", "pagination", "user_authorization"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Agora que os handlers existem, reúna as rotas da feature e acrescente-as ao grupo que exige Bearer. Mantenha cadastro e login no grupo público.</p>
            <Subchapter title={<code>src/features/list/infra/http/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>error</code>, <code>create_list</code>, <code>delete_list</code>, <code>get_list</code>, <code>list_lists</code>, <code>list_response</code>, <code>routes</code>, <code>update_list</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/list/infra/http/mod.rs" checkpoint>{`mod error;

pub mod create_list;
pub mod delete_list;
pub mod get_list;
pub mod list_lists;
pub mod list_response;
pub mod routes;
pub mod update_list;
`}</Code>
              <p>Substitua o arquivo pela versão cumulativa com <code>routes</code>, mantendo as declarações dos handlers.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/http/routes.rs</code>}>
              <p>Agrupe as rotas da feature antes de ligá-las ao router principal. A associação entre método, caminho e handler ficará explícita neste ponto.</p>
              <Code language="rust" path="src/features/list/infra/http/routes.rs" checkpoint>{`use utoipa_axum::{router::OpenApiRouter, routes};

use crate::{
    app_state::AppState,
    features::list::infra::http::{create_list, delete_list, get_list, list_lists, update_list},
};

pub fn router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new()
        .routes(routes!(create_list::create_list, list_lists::list_lists))
        .routes(routes!(
            get_list::get_list,
            update_list::update_list,
            delete_list::delete_list
        ))
}
`}</Code>
              <p>Agrupe os handlers declarados na feature. A macro routes registra a operação na rota e inclui sua descrição no OpenAPI.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/router.rs</code>}>
              <p>O router junta as rotas e as camadas que cada grupo usa. Acompanhe de onde vem o estado e em que ponto uma rota passa a exigir autenticação.</p>
              <Code language="rust" path="src/app/router.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    app_state::AppState,
    config::http::{BODY_SIZE_LIMIT, BODY_TIMEOUT, HttpConfig},
    features::{
        list::infra::http::routes as list_routes,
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
    let mut router = list_routes::router().merge(user_routes::protected_router());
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
`}</Code>
              <p>O router une rotas públicas e protegidas e aplica require_user só no grupo protegido. ServiceBuilder compõe trace, host, CORS, controle de carga, prazo e tamanho do corpo. As rotas e suas anotações também formam o documento OpenAPI.</p>
            </Subchapter>
            <CodeExample language="text" title="A coleção e o recurso individual">{`GET /lists?limit=2&offset=0 → página da conta
GET /lists/{id}              → uma lista acessível à conta
`}</CodeExample>
            <p>As duas rotas dependem de autenticação e entram em casos de uso diferentes. Só a primeira precisa interpretar a paginação.</p>
            <Glossary terms={["router", "middleware", "jwt", "openapi"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>As rotas da feature já estão ligadas ao router principal. Agora acrescente os módulos que vão testar essa integração.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <p>Crie esta pasta na raiz do projeto para os arquivos que serão usados a seguir.</p>
              <Code language="bash">{`mkdir -p src/app/tests/lists
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/app/tests/lists</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>lists</code>, <code>signin</code>, <code>signup</code>, <code>support</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/mod.rs" checkpoint>{`mod lists;
mod signin;
mod signup;
mod support;
`}</Code>
              <p>Substitua <code>app/tests/mod.rs</code> pela versão cumulativa, que inclui <code>lists</code> junto dos testes anteriores.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/lists/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>creation</code>, <code>deletes</code>, <code>listing</code>, <code>schemas</code>, <code>updates</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/lists/mod.rs" checkpoint>{`mod creation;
mod deletes;
mod listing;
mod schemas;
mod updates;
`}</Code>
              <p>Declare os arquivos que vão verificar as operações e o contrato HTTP da feature.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Os testes montam uma conta e uma sessão de apoio. Depois enviam as requisições reais ao router e verificam o código e o corpo de cada operação.</p>
            <Subchapter title={<code>src/app/tests/lists/creation.rs</code>}>
              <p>Exercite a criação pelo mesmo ponto de entrada da API. Confira como o identificador e os campos aparecem na resposta.</p>
              <Code language="rust" path="src/app/tests/lists/creation.rs" checkpoint>{`use crate::app::tests::support::{default_page, json_body, request, test_app};
use axum::http::StatusCode;
use serde_json::json;
#[tokio::test]
async fn creates_list_with_trimmed_name_and_uuid() {
    let app = test_app().await;
    let response = request(&app, "POST", "/lists", r#"{"name":" Compras "}"#).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let created = json_body(response).await;
    let id = created["id"]
        .as_str()
        .expect("o ID retornado deveria ser uma string");
    uuid::Uuid::parse_str(id).expect("o ID retornado deveria ser um UUID válido");
    assert_eq!(created["name"], "Compras");
}

#[tokio::test]
async fn invalid_requests_return_json_errors_without_creating_lists() {
    let app = test_app().await;
    for body in [r#"{"name":"   "}"#, r#"{"name":"#] {
        let response = request(&app, "POST", "/lists", body).await;
        assert_eq!(response.status(), StatusCode::BAD_REQUEST);
        assert!(json_body(response).await["message"].is_string());
    }
    let response = request(&app, "GET", "/lists/invalid", "").await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert!(json_body(response).await["message"].is_string());
    assert_eq!(
        json_body(request(&app, "GET", "/lists", "").await).await,
        default_page(json!([]))
    );
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>creates_list_with_trimmed_name_and_uuid</code>, <code>invalid_requests_return_json_errors_without_creating_lists</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/lists/deletes.rs</code>}>
              <p>Confira o que acontece com o registro escolhido e com os registros que precisam sobreviver à exclusão.</p>
              <Code language="rust" path="src/app/tests/lists/deletes.rs" checkpoint>{`use crate::app::tests::support::{json_body, request, test_app};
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
`}</Code>
              <p>Esta versão testa a exclusão da lista e os pedidos posteriores ao mesmo ID. O teste HTTP de cascata vem depois de implementarmos as rotas de tarefas.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/lists/listing.rs</code>}>
              <p>Prepare dados que tornem possível distinguir uma página correta de uma coleção vazia ou de registros da conta errada.</p>
              <Code language="rust" path="src/app/tests/lists/listing.rs" checkpoint>{`use crate::app::tests::support::{default_page, json_body, request, test_app};
use axum::http::StatusCode;
use serde_json::json;
#[tokio::test]
async fn returns_empty_when_no_lists_exist() {
    let app = test_app().await;
    let response = request(&app, "GET", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([])));
}

#[tokio::test]
async fn returns_created_list_by_id() {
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

    let response = request(&app, "GET", &path, "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, created);
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>returns_empty_when_no_lists_exist</code>, <code>returns_created_list_by_id</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/lists/schemas.rs</code>}>
              <p>Os clientes podem depender do OpenAPI. Confira que os campos e restrições documentados correspondem ao que as rotas realmente aceitam e devolvem.</p>
              <Code language="rust" path="src/app/tests/lists/schemas.rs" checkpoint>{`use crate::app::tests::support::{json_body, request, test_app};
use axum::http::StatusCode;
#[tokio::test]
async fn openapi_includes_all_list_operations() {
    let app = test_app().await;
    let response = request(&app, "GET", "/openapi.json", "").await;
    assert_eq!(response.status(), StatusCode::OK);
    let document = json_body(response).await;

    assert_eq!(
        document["components"]["schemas"]["ListResponse"]["properties"]["id"]["format"],
        "uuid"
    );
    assert_eq!(
        document["paths"]["/lists"]["post"]["responses"]["400"]["content"]["application/json"]["schema"]
            ["$ref"],
        "#/components/schemas/ErrorResponse"
    );
    assert_eq!(
        document["components"]["schemas"]["ErrorResponse"]["properties"]["code"]["$ref"],
        "#/components/schemas/ErrorCode"
    );

    for (path, methods) in [
        ("/lists", &["get", "post"][..]),
        ("/lists/{id}", &["get", "put", "delete"][..]),
    ] {
        for method in methods {
            assert!(
                document["paths"][path][method].is_object(),
                "missing {method} {path}"
            );
        }
    }
}
`}</Code>
              <p>O teste <code>openapi_includes_all_list_operations</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/lists/updates.rs</code>}>
              <p>Compare os valores antes e depois da atualização. Assim fica visível que só a operação autorizada altera o campo esperado.</p>
              <Code language="rust" path="src/app/tests/lists/updates.rs" checkpoint>{`use crate::app::tests::support::{default_page, json_body, request, test_app};
use axum::http::StatusCode;
use serde_json::json;
#[tokio::test]
async fn updates_list_and_exposes_updated_name_in_listing() {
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

    let response = request(&app, "PUT", &path, r#"{"name":"Escola"}"#).await;
    assert_eq!(response.status(), StatusCode::OK);
    let updated = json_body(response).await;
    assert_eq!(updated, json!({"id": id, "name": "Escola"}));
    assert_eq!(
        json_body(request(&app, "GET", "/lists", "").await).await,
        default_page(json!([updated]))
    );
}
`}</Code>
              <p>O teste <code>updates_list_and_exposes_updated_name_in_listing</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <CodeExample language="text" title="O teste verifica o ciclo inteiro da lista">{`criar → guardar ID da resposta → consultar → atualizar ou excluir → consultar de novo
`}</CodeExample>
            <p>O ID veio da própria API. Cada chamada posterior confirma o contrato e o efeito que a operação anterior deixou.</p>
            <Glossary terms={["http_tests", "json", "pagination"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Reinicie o servidor com cargo run no terminal do projeto. No outro terminal, obtenha um access token novo para Lia e troque COLE_O_ACCESS_TOKEN pelo valor retornado. Mantenha o prefixo Bearer.</p>
            <Code language="bash">{`xh GET http://127.0.0.1:8000/lists
`}</Code>
            <p>Sem Authorization, a resposta deve ser 401.</p>
            <Code language="bash">{`xh POST http://127.0.0.1:8000/signin email=lia@example.test password=senha-da-lia
`}</Code>
            <p>Use o login da aula anterior para obter um access token novo. Se estiver em um banco vazio, refaça primeiro o cadastro.</p>
            <Code language="bash">{`xh POST http://127.0.0.1:8000/lists "Authorization:Bearer COLE_O_ACCESS_TOKEN" name=Estudos
`}</Code>
            <p>A resposta deve ser 201. Guarde o ID da lista e, se quiser repetir o exercício depois, use o mesmo arquivo de banco.</p>
            <Code language="bash">{`xh GET "http://127.0.0.1:8000/lists?limit=2&offset=0" "Authorization:Bearer COLE_O_ACCESS_TOKEN"
`}</Code>
            <p>Espere 200 com items e pagination. Pare o servidor com Ctrl+C antes de editar a próxima etapa.</p>
            <Glossary terms={["xh", "jwt", "user_authorization"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 171 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`src/app/
└── router.rs
src/app/tests/
└── mod.rs
src/app/tests/lists/
├── creation.rs
├── deletes.rs
├── listing.rs
├── mod.rs
├── schemas.rs
└── updates.rs
src/features/list/infra/
└── mod.rs
src/features/list/infra/http/
├── create_list.rs
├── delete_list.rs
├── error.rs
├── get_list.rs
├── list_lists.rs
├── list_response.rs
├── mod.rs
├── routes.rs
└── update_list.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[10]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
