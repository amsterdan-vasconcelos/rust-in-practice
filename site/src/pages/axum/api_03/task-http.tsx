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
  "Expor criação, consulta, atualização e exclusão de tarefas",
  "Conferir erros e paginação no router"
]

const chapters = [
  { id: "crie-os-caminhos-desta-etapa", title: "1. Crie a pasta da feature HTTP" },
  { id: "declare-os-modulos", title: "2. Declare os módulos" },
  { id: "prepare-as-respostas-e-os-erros", title: "3. Prepare as respostas e os erros" },
  { id: "implemente-os-handlers-e-exponha-as-rotas", title: "4. Implemente os handlers e exponha as rotas" },
  { id: "atualize-e-exclua-tarefas-pelo-http", title: "5. Atualize e exclua tarefas pelo HTTP" },
  { id: "prepare-os-modulos-de-teste-do-router", title: "6. Prepare a pasta e os módulos de teste do router" },
  { id: "confira-a-task-no-router", title: "7. Confira a task no router" },
  { id: "confira-o-contrato-e-as-atualizacoes", title: "8. Confira o contrato e as atualizações" },
  { id: "teste-a-exclusao-em-cascata-pelo-http", title: "9. Teste a exclusão em cascata pelo HTTP" },
  { id: "crie-e-consulte-uma-tarefa-sua", title: "10. Crie e consulte uma tarefa sua" },
  { id: "confira-a-etapa-antes-de-continuar", title: "11. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "12. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "13. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("task-http")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Lia já enxerga suas listas. Vamos fazer o mesmo com suas tarefas, consultando sempre a lista que guarda o vínculo com a conta.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Do JSON à alteração de uma tarefa</p>
            <ol class="grid gap-1">
              <li>Converta entradas e saídas com DTOs.</li>
              <li>Trate cada forma de description no pedido de atualização.</li>
              <li>Observe autenticação, propriedade e exclusão em cascata pelo HTTP.</li>
            </ol>
          </Card>
          <Chapter {...chapters[0]}>
            <p>Na raiz do projeto, prepare a pasta dos DTOs, dos handlers e das rotas da feature.</p>
            <Code language="bash">{`mkdir -p src/features/task/infra/http
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Antes de preencher os arquivos, crie ou substitua integralmente as declarações na ordem abaixo. O compilador encontra os arquivos quando a etapa estiver completa.</p>
            <Subchapter title={<code>src/features/task/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>http</code>, <code>repositories</code>, <code>services</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/task/infra/mod.rs" checkpoint>{`pub mod http;
pub mod repositories;
pub mod services;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>http</code>, <code>repositories</code>, <code>services</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/http/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>error</code>, <code>create_task</code>, <code>delete_task</code>, <code>list_tasks</code>, <code>task_response</code>, <code>update_task</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/task/infra/http/mod.rs">{`mod error;

pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod task_response;
pub mod update_task;
`}</Code>
              <p>Declare os arquivos que recebem as entradas e montam as respostas da feature. O módulo <code>routes</code> entra depois dos handlers.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>A resposta mantém list_id e pode ter uma descrição ausente. Prepare a conversão de domínio para JSON e o tratamento de indisponibilidade, validação e recurso inacessível.</p>
            <Subchapter title={<code>src/features/task/infra/http/task_response.rs</code>}>
              <p>O JSON da API precisa ter um formato conhecido pelos clientes. Projete uma resposta com os campos públicos e a conversão a partir dos tipos usados internamente.</p>
              <Code language="rust" path="src/features/task/infra/http/task_response.rs" checkpoint>{`use crate::features::task::domain::task::Task;
use serde::Serialize;

#[derive(Serialize, utoipa::ToSchema)]
pub struct TaskResponse {
    #[schema(format = "uuid")]
    id: String,
    #[schema(format = "uuid")]
    list_id: String,
    #[schema(max_length = 200)]
    name: String,
    #[schema(required = true, max_length = 5000)]
    description: Option<String>,
}

impl From<Task> for TaskResponse {
    fn from(task: Task) -> Self {
        Self {
            id: task.id.to_string(),
            list_id: task.list_id.to_string(),
            name: task.name.into_inner(),
            description: task.description.map(|description| description.into_inner()),
        }
    }
}
`}</Code>
              <p>Converta os dados do domínio em campos usados no JSON. Serialize gera o corpo e ToSchema descreve sua estrutura no OpenAPI.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/http/error.rs</code>}>
              <p>Dê às falhas que vêm da aplicação um significado HTTP. Assim o status e o corpo seguem o mesmo formato nas rotas desta feature.</p>
              <Code language="rust" path="src/features/task/infra/http/error.rs" checkpoint>{`use crate::{
    features::task::{
        app::{
            interfaces::task_repository::TaskRepositoryError,
            usecases::{create_task::CreateTaskError, list_tasks::ListTasksError},
        },
        domain::{task_description::TaskDescriptionError, task_name::TaskNameError},
    },
    infra::http::error::ApiError,
};

impl From<TaskDescriptionError> for ApiError {
    fn from(error: TaskDescriptionError) -> Self {
        Self::BadRequest(error.to_string())
    }
}

impl From<TaskNameError> for ApiError {
    fn from(error: TaskNameError) -> Self {
        Self::BadRequest(error.to_string())
    }
}

impl From<TaskRepositoryError> for ApiError {
    fn from(error: TaskRepositoryError) -> Self {
        match error {
            TaskRepositoryError::Busy(_) => Self::ServiceUnavailable(Box::new(error)),
            error => Self::Internal(Box::new(error)),
        }
    }
}

impl From<CreateTaskError> for ApiError {
    fn from(error: CreateTaskError) -> Self {
        match error {
            CreateTaskError::ListNotFound => Self::NotFound("lista não encontrada".to_string()),
            CreateTaskError::TaskRepository(error) => error.into(),
        }
    }
}

impl From<ListTasksError> for ApiError {
    fn from(error: ListTasksError) -> Self {
        match error {
            ListTasksError::ListNotFound => Self::NotFound("lista não encontrada".to_string()),
            ListTasksError::TaskRepository(error) => error.into(),
        }
    }
}
`}</Code>
              <p>Converta erros da dependência em erros desta camada. Observe a variante escolhida no match e o que fica disponível na causa, no status ou na mensagem de saída.</p>
            </Subchapter>
            <CodeExample language="json" title="A resposta sempre representa o estado atual">{`{
  "id": "2d783b2f-e5ae-437b-b638-cef522c87d34",
  "list_id": "31d8e773-a296-40e7-b269-a7c84ef94482",
  "name": "Estudar",
  "description": null
}
`}</CodeExample>
            <p>A resposta usa <code>null</code> para indicar uma tarefa sem descrição. Na requisição de atualização, a presença da chave tem um significado próprio.</p>
            <Glossary terms={["dto", "option", "into_response", "serde"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Use a identidade do Bearer para criar na lista acessível, listar sua página ou alterar uma tarefa. Acrescente o router da feature ao mesmo grupo protegido das listas.</p>
            <Subchapter title={<code>src/features/task/infra/http/create_task.rs</code>}>
              <p>A requisição traz os dados de criação. Converta o corpo para os tipos esperados pelo caso de uso e escolha a resposta quando o recurso for criado.</p>
              <Code language="rust" path="src/features/task/infra/http/create_task.rs" checkpoint>{`use axum::{Extension, Json, extract::State, http::StatusCode};
use serde::Deserialize;

use crate::{
    app_state::AppState,
    features::user::domain::user_id::UserId,
    features::{
        list::domain::list_id::ListId,
        task::{
            app::usecases::create_task::CreateTaskCommand,
            domain::{task_description::TaskDescription, task_name::TaskName},
            infra::http::task_response::TaskResponse,
        },
    },
    infra::http::{
        error::{ApiError, ErrorResponse},
        json::{ApiJson, IntoCommand},
    },
};

#[derive(Deserialize, utoipa::ToSchema)]
#[serde(deny_unknown_fields)]
pub struct CreateTaskRequest {
    #[schema(format = "uuid")]
    list_id: String,
    #[schema(max_length = 200)]
    name: String,
    #[schema(max_length = 5000)]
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

#[utoipa::path(
    post,
    path = "/tasks",
    operation_id = "createTask",
    tag = "tasks",
    request_body = CreateTaskRequest,
    responses(
        (status = 201, description = "Tarefa criada", body = TaskResponse),
        (status = 400, description = "Host, dados ou JSON inválidos", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 404, description = "Lista não encontrada", body = ErrorResponse),
        (status = 408, description = "Prazo de 10 segundos para receber o corpo excedido", body = ErrorResponse),
        (status = 413, description = "Corpo JSON acima de 64 KiB", body = ErrorResponse),
        (status = 415, description = "Content-Type incompatível", body = ErrorResponse),
        (status = 422, description = "JSON incompatível com o formato esperado", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse)
    )
)]
pub async fn create_task(
    State(state): State<AppState>,
    Extension(owner_id): Extension<UserId>,
    ApiJson(command): ApiJson<CreateTaskRequest>,
) -> Result<(StatusCode, Json<TaskResponse>), ApiError> {
    let task = state.tasks.create.execute(owner_id, command).await?;
    Ok((StatusCode::CREATED, Json(task.into())))
}
`}</Code>
              <p>O handler extrai os dados do pedido e recebe o UserId da requisição autenticada. Ele chama o serviço e transforma o resultado em resposta. O atributo utoipa documenta parâmetros, corpo e status.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/http/list_tasks.rs</code>}>
              <p>Nesta rota, os parâmetros de consulta controlam a página. Entregue ao caso de uso o limite, o deslocamento e a identidade autenticada.</p>
              <Code language="rust" path="src/features/task/infra/http/list_tasks.rs" checkpoint>{`use axum::{Extension, Json, extract::State};

use crate::{
    app_state::AppState,
    features::user::domain::user_id::UserId,
    features::{list::domain::list_id::ListId, task::infra::http::task_response::TaskResponse},
    infra::http::{
        error::{ApiError, ErrorResponse},
        pagination::{ApiPagination, PageResponse, PaginationQuery},
        path::ApiPath,
    },
};

#[utoipa::path(
    get,
    path = "/lists/{id}/tasks",
    operation_id = "listTasks",
    tag = "tasks",
    params(("id" = String, Path, format = "uuid", description = "UUID da lista"), PaginationQuery),
    responses(
        (status = 200, description = "Página de tarefas da lista", body = PageResponse<TaskResponse>),
        (status = 400, description = "Host, ID ou paginação inválida", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 404, description = "Lista não encontrada", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse)
    )
)]
pub async fn list_tasks(
    State(state): State<AppState>,
    Extension(owner_id): Extension<UserId>,
    ApiPath(list_id): ApiPath<ListId>,
    ApiPagination(pagination): ApiPagination,
) -> Result<Json<PageResponse<TaskResponse>>, ApiError> {
    let page = state
        .tasks
        .list
        .execute(owner_id, list_id, pagination)
        .await?;

    Ok(Json(PageResponse::from_page(page)))
}
`}</Code>
              <p>O handler extrai os dados do pedido e recebe o UserId da requisição autenticada. Ele chama o serviço e transforma o resultado em resposta. O atributo utoipa documenta parâmetros, corpo e status.</p>
            </Subchapter>
            <Glossary terms={["extractors", "http", "pagination"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>A criação e a listagem já têm seus handlers. Agora converta a intenção de atualização e descubra como o router liga as operações ao usuário autenticado.</p>
            <Subchapter title={<code>src/features/task/infra/http/update_task.rs</code>}>
              <p>A atualização recebe o ID no caminho e os campos novos no corpo. O handler precisa interpretar essas duas partes antes de chamar a aplicação.</p>
              <Code language="rust" path="src/features/task/infra/http/update_task.rs" checkpoint>{`use axum::{Extension, Json, extract::State};
use serde::{Deserialize, Deserializer};

use crate::{
    app_state::AppState,
    features::task::{
        app::{
            interfaces::task_repository::DescriptionChange,
            usecases::update_task::UpdateTaskCommand,
        },
        domain::{task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
        infra::http::task_response::TaskResponse,
    },
    features::user::domain::user_id::UserId,
    infra::http::{
        error::{ApiError, ErrorResponse},
        json::{ApiJson, IntoCommand},
        path::ApiPath,
    },
};

#[derive(Deserialize, utoipa::ToSchema)]
#[serde(deny_unknown_fields)]
pub struct UpdateTaskRequest {
    #[schema(max_length = 200)]
    name: String,
    /// Ausente mantém a descrição atual, null remove e texto substitui.
    #[serde(default, deserialize_with = "deserialize_description")]
    #[schema(value_type = Option<String>, max_length = 5000)]
    description: Option<Option<String>>,
}

fn deserialize_description<'de, D>(deserializer: D) -> Result<Option<Option<String>>, D::Error>
where
    D: Deserializer<'de>,
{
    Option::<String>::deserialize(deserializer).map(Some)
}

impl IntoCommand for UpdateTaskRequest {
    type Command = UpdateTaskCommand;

    fn into_command(self) -> Result<Self::Command, ApiError> {
        Ok(UpdateTaskCommand {
            name: TaskName::try_from(self.name)?,
            description: match self.description {
                None => DescriptionChange::Keep,
                Some(None) => DescriptionChange::Clear,
                Some(Some(value)) => DescriptionChange::Set(TaskDescription::try_from(value)?),
            },
        })
    }
}

#[utoipa::path(
    put,
    path = "/tasks/{id}",
    operation_id = "updateTask",
    tag = "tasks",
    params(("id" = String, Path, format = "uuid", description = "UUID da tarefa")),
    request_body = UpdateTaskRequest,
    responses(
        (status = 200, description = "Tarefa atualizada", body = TaskResponse),
        (status = 400, description = "Host, ID, nome ou JSON inválido", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 404, description = "Tarefa não encontrada", body = ErrorResponse),
        (status = 408, description = "Prazo de 10 segundos para receber o corpo excedido", body = ErrorResponse),
        (status = 413, description = "Corpo JSON acima de 64 KiB", body = ErrorResponse),
        (status = 415, description = "Content-Type incompatível", body = ErrorResponse),
        (status = 422, description = "JSON incompatível com o formato esperado", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse)
    )
)]
pub async fn update_task(
    State(state): State<AppState>,
    Extension(owner_id): Extension<UserId>,
    ApiPath(id): ApiPath<TaskId>,
    ApiJson(command): ApiJson<UpdateTaskRequest>,
) -> Result<Json<TaskResponse>, ApiError> {
    let task = state
        .tasks
        .update
        .execute(owner_id, id, command)
        .await?
        .ok_or_else(|| ApiError::NotFound("tarefa não encontrada".to_string()))?;

    Ok(Json(task.into()))
}
`}</Code>
              <p>O DTO precisa distinguir uma chave ausente de uma chave presente com <code>null</code>. Quando a chave falta, <code>#[serde(default)]</code> deixa o <code>Option</code> externo como <code>None</code>. Quando ela aparece, <code>deserialize_description</code> lê um <code>Option&lt;String&gt;</code> e envolve o resultado em <code>Some</code>. O <code>Option</code> externo registra a presença da chave. O interno guarda texto ou <code>null</code>.</p>
              <ul>
                <li><code>{'{"name":"Revisar"}'}</code> produz <code>None</code>. O comando recebe <code>Keep</code>.</li>
                <li><code>{'{"name":"Revisar","description":null}'}</code> produz <code>Some(None)</code>. O comando recebe <code>Clear</code>.</li>
                <li><code>{'{"name":"Revisar","description":"Capítulo 4"}'}</code> produz <code>Some(Some(texto))</code>. Depois da validação de <code>TaskDescription</code>, o comando recebe <code>Set</code>.</li>
              </ul>
              <p>O OpenAPI descreve <code>description</code> como string opcional que pode ser nula. O nome continua obrigatório. Quando a conversão dá certo, o handler passa a instrução ao caso de uso com o ID da tarefa e a conta autenticada.</p>
            </Subchapter>
            <CodeExample language="text" title="Três corpos de atualização e seus efeitos">{`{"name":"Estudar"}                         → Keep
{"name":"Estudar","description":null}      → Clear
{"name":"Estudar","description":"Cap. 2"}  → Set
`}</CodeExample>
            <p>O <code>Option</code> externo do DTO registra a presença da chave. O interno separa <code>null</code> de texto. O handler entrega <code>DescriptionChange</code> ao caso de uso.</p>
            <Subchapter title={<code>src/features/task/infra/http/delete_task.rs</code>}>
              <p>O handler que exclui recebe o ID e a identidade autenticada. Converta o resultado da aplicação em uma resposta sem corpo ou no erro correspondente.</p>
              <Code language="rust" path="src/features/task/infra/http/delete_task.rs" checkpoint>{`use axum::{Extension, extract::State, http::StatusCode};

use crate::{
    app_state::AppState,
    features::task::{
        app::interfaces::task_repository::DeleteTaskOutcome, domain::task_id::TaskId,
    },
    features::user::domain::user_id::UserId,
    infra::http::{
        error::{ApiError, ErrorResponse},
        path::ApiPath,
    },
};

#[utoipa::path(
    delete,
    path = "/tasks/{id}",
    operation_id = "deleteTask",
    tag = "tasks",
    params(("id" = String, Path, format = "uuid", description = "UUID da tarefa")),
    responses(
        (status = 204, description = "Tarefa excluída"),
        (status = 400, description = "Host ou ID inválido", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 404, description = "Tarefa não encontrada", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse)
    )
)]
pub async fn delete_task(
    State(state): State<AppState>,
    Extension(owner_id): Extension<UserId>,
    ApiPath(id): ApiPath<TaskId>,
) -> Result<StatusCode, ApiError> {
    let outcome = state.tasks.delete.execute(owner_id, id).await?;

    match outcome {
        DeleteTaskOutcome::Deleted => Ok(StatusCode::NO_CONTENT),
        DeleteTaskOutcome::NotFound => Err(ApiError::NotFound("tarefa não encontrada".to_string())),
    }
}
`}</Code>
              <p>O handler extrai os dados do pedido e recebe o UserId da requisição autenticada. Ele chama o serviço e transforma o resultado em resposta. O atributo utoipa documenta parâmetros, corpo e status.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/http/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>error</code>, <code>create_task</code>, <code>delete_task</code>, <code>list_tasks</code>, <code>routes</code>, <code>task_response</code>, <code>update_task</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/task/infra/http/mod.rs" checkpoint>{`mod error;

pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod routes;
pub mod task_response;
pub mod update_task;
`}</Code>
              <p>Substitua o arquivo pela versão cumulativa com <code>routes</code>, mantendo as declarações dos handlers.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/http/routes.rs</code>}>
              <p>Agrupe as rotas da feature antes de ligá-las ao router principal. A associação entre método, caminho e handler ficará explícita neste ponto.</p>
              <Code language="rust" path="src/features/task/infra/http/routes.rs" checkpoint>{`use utoipa_axum::{router::OpenApiRouter, routes};

use crate::{
    app_state::AppState,
    features::task::infra::http::{create_task, delete_task, list_tasks, update_task},
};

pub fn router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new()
        .routes(routes!(create_task::create_task))
        .routes(routes!(list_tasks::list_tasks))
        .routes(routes!(update_task::update_task, delete_task::delete_task))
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
`}</Code>
              <p>O router une rotas públicas e protegidas e aplica require_user só no grupo protegido. ServiceBuilder compõe trace, host, CORS, controle de carga, prazo e tamanho do corpo. As rotas e suas anotações também formam o documento OpenAPI.</p>
            </Subchapter>
            <Glossary terms={["extractors", "router", "user_authorization", "pagination", "openapi", "serde", "option", "enum_match"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>As rotas da feature já estão ligadas ao router principal. Agora acrescente os módulos que vão testar essa integração.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <p>Crie esta pasta na raiz do projeto para os arquivos que serão usados a seguir.</p>
              <Code language="bash">{`mkdir -p src/app/tests/tasks
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/app/tests/tasks</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>lists</code>, <code>signin</code>, <code>signup</code>, <code>support</code>, <code>tasks</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/mod.rs" checkpoint>{`mod lists;
mod signin;
mod signup;
mod support;
mod tasks;
`}</Code>
              <p>Substitua <code>app/tests/mod.rs</code> pela versão cumulativa, que inclui <code>tasks</code> junto dos testes anteriores.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/tasks/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>creation</code>, <code>deletes</code>, <code>listing</code>, <code>schemas</code>, <code>updates</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/tasks/mod.rs" checkpoint>{`mod creation;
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
            <p>Com as rotas disponíveis, use o router para verificar sucesso, entrada inválida e recurso inexistente. Esse teste passa pelos extratores, pelo caso de uso e pelo SQLite.</p>
            <Subchapter title={<code>src/app/tests/tasks/creation.rs</code>}>
              <p>Exercite a criação pelo mesmo ponto de entrada da API. Confira como o identificador e os campos aparecem na resposta.</p>
              <Code language="rust" path="src/app/tests/tasks/creation.rs" checkpoint>{`use crate::app::tests::support::{create_list_id, json_body, request, test_app};
use axum::http::StatusCode;
use serde_json::json;
async fn check_task_creation(description: Option<&str>) {
    let app = test_app().await;
    let list_id = create_list_id(&app).await;
    let mut body = json!({"list_id": list_id, "name": "  Estudar Rust  "});
    if let Some(description) = description {
        body["description"] = json!(description);
    }
    let response = request(&app, "POST", "/tasks", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let created = json_body(response).await;
    assert_eq!(created["list_id"], list_id);
    assert_eq!(created["name"], "Estudar Rust");
    assert_eq!(created.get("description"), Some(&json!(description)));
    created["id"]
        .as_str()
        .expect("a tarefa deveria ter um ID textual")
        .parse::<uuid::Uuid>()
        .expect("o ID da tarefa deveria ser um UUID válido");
}

#[tokio::test]
async fn creates_task_with_description() {
    check_task_creation(Some("Ler sobre ownership")).await;
}

#[tokio::test]
async fn creates_task_without_description() {
    check_task_creation(None).await;
}

#[tokio::test]
async fn rejects_missing_list() {
    let app = test_app().await;
    let body = json!({"list_id": uuid::Uuid::new_v4().to_string(), "name": "Estudar"});
    let response = request(&app, "POST", "/tasks", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(json_body(response).await["code"], "not_found");
}

#[tokio::test]
async fn rejects_deleted_list() {
    let app = test_app().await;
    let list_id = create_list_id(&app).await;
    let response = request(&app, "DELETE", &format!("/lists/{list_id}"), "").await;
    assert_eq!(response.status(), StatusCode::NO_CONTENT);

    let body = json!({"list_id": list_id, "name": "Estudar"});
    let response = request(&app, "POST", "/tasks", &body.to_string()).await;

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    let error = json_body(response).await;
    assert_eq!(error["code"], "not_found");
    assert_eq!(error["message"], "lista não encontrada");
}

#[tokio::test]
async fn rejects_invalid_list_id() {
    let app = test_app().await;
    let response = request(
        &app,
        "POST",
        "/tasks",
        r#"{"list_id":"invalid","name":"Estudar"}"#,
    )
    .await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert_eq!(json_body(response).await["code"], "invalid_request");
}

#[tokio::test]
async fn rejects_empty_name() {
    let app = test_app().await;
    let list_id = create_list_id(&app).await;
    let body = json!({"list_id": list_id, "name": "   "});
    let response = request(&app, "POST", "/tasks", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert_eq!(json_body(response).await["code"], "invalid_request");
}
`}</Code>
              <p>Este arquivo verifica 6 cenários, entre eles <code>creates_task_with_description</code>, <code>creates_task_without_description</code>, <code>rejects_missing_list</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/tasks/deletes.rs</code>}>
              <p>Confira o que acontece com o registro escolhido e com os registros que precisam sobreviver à exclusão.</p>
              <Code language="rust" path="src/app/tests/tasks/deletes.rs" checkpoint>{`use crate::app::tests::support::{
    create_list_id, create_task, default_page, json_body, request, test_app,
};
use axum::{body::to_bytes, http::StatusCode};
use serde_json::json;

#[tokio::test]
async fn deletes_only_requested_task_and_keeps_list() {
    let app = test_app().await;
    let list_id = create_list_id(&app).await;
    let first = create_task(&app, &list_id, "Primeira tarefa", None).await;
    let second = create_task(&app, &list_id, "Segunda tarefa", None).await;
    let id = first["id"].as_str().expect("a tarefa deveria ter um ID");
    let path = format!("/tasks/{id}");

    let response = request(&app, "DELETE", &path, "").await;
    assert_eq!(response.status(), StatusCode::NO_CONTENT);
    let body = to_bytes(response.into_body(), 1024)
        .await
        .expect("o corpo deveria ser legível");
    assert!(body.is_empty());

    let response = request(&app, "GET", &format!("/lists/{list_id}/tasks"), "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([second])));
    assert_eq!(
        request(&app, "GET", &format!("/lists/{list_id}"), "")
            .await
            .status(),
        StatusCode::OK
    );
    assert_eq!(
        request(&app, "DELETE", &path, "").await.status(),
        StatusCode::NOT_FOUND
    );
}

#[tokio::test]
async fn returns_not_found_for_missing_task() {
    let app = test_app().await;
    let path = format!("/tasks/{}", uuid::Uuid::new_v4());
    let response = request(&app, "DELETE", &path, "").await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(json_body(response).await["code"], "not_found");
}

#[tokio::test]
async fn rejects_invalid_id() {
    let app = test_app().await;
    let response = request(&app, "DELETE", "/tasks/invalid", "").await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert_eq!(json_body(response).await["code"], "invalid_request");
}
`}</Code>
              <p>Este arquivo verifica 3 cenários, entre eles <code>deletes_only_requested_task_and_keeps_list</code>, <code>returns_not_found_for_missing_task</code>, <code>rejects_invalid_id</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/tasks/listing.rs</code>}>
              <p>Prepare dados que tornem possível distinguir uma página correta de uma coleção vazia ou de registros da conta errada.</p>
              <Code language="rust" path="src/app/tests/tasks/listing.rs" checkpoint>{`use crate::app::tests::support::{
    create_list_id, create_task, default_page, json_body, request, test_app,
};
use axum::http::StatusCode;
use serde_json::json;

#[tokio::test]
async fn returns_tasks_only_from_requested_list() {
    let app = test_app().await;
    let list_id = create_list_id(&app).await;
    let other_id = create_list_id(&app).await;
    let task = create_task(&app, &list_id, "Estudar Rust", None).await;
    create_task(&app, &other_id, "Outra tarefa", None).await;

    let path = format!("/lists/{list_id}/tasks");
    let response = request(&app, "GET", &path, "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([task])));
}

#[tokio::test]
async fn returns_empty_for_existing_list_without_tasks() {
    let app = test_app().await;
    let list_id = create_list_id(&app).await;
    let path = format!("/lists/{list_id}/tasks");
    let response = request(&app, "GET", &path, "").await;

    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([])));
}

#[tokio::test]
async fn returns_not_found_for_missing_list() {
    let app = test_app().await;
    let path = format!("/lists/{}/tasks", uuid::Uuid::new_v4());
    let response = request(&app, "GET", &path, "").await;

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(json_body(response).await["code"], "not_found");
}

#[tokio::test]
async fn rejects_invalid_list_id() {
    let app = test_app().await;
    let response = request(&app, "GET", "/lists/invalid/tasks", "").await;

    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert_eq!(json_body(response).await["code"], "invalid_request");
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>returns_tasks_only_from_requested_list</code>, <code>returns_empty_for_existing_list_without_tasks</code>, <code>returns_not_found_for_missing_list</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "http", "user_authorization"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Depois de verificar criação, exclusão e leitura, confira o que o OpenAPI promete para a descrição e como os três formatos se comportam na atualização.</p>
            <Subchapter title={<code>src/app/tests/tasks/schemas.rs</code>}>
              <p>Os clientes podem depender do OpenAPI. Confira que os campos e restrições documentados correspondem ao que as rotas realmente aceitam e devolvem.</p>
              <Code language="rust" path="src/app/tests/tasks/schemas.rs" checkpoint>{`use crate::app::tests::support::{json_body, request, test_app};
use serde_json::{Value, json};

fn assert_nullable_string(schema: &Value) {
    let types = schema["properties"]["description"]["type"]
        .as_array()
        .expect("a descrição deveria declarar os tipos permitidos");

    assert_eq!(types.len(), 2);
    assert!(types.contains(&json!("string")));
    assert!(types.contains(&json!("null")));
}

#[tokio::test]
async fn response_description_is_required_and_nullable() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;
    let schema = &document["components"]["schemas"]["TaskResponse"];
    let required = schema["required"]
        .as_array()
        .expect("o schema deveria declarar campos obrigatórios");

    assert!(required.contains(&json!("description")));
    assert_nullable_string(schema);
}

#[tokio::test]
async fn request_description_remains_optional_and_nullable() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;

    for name in ["CreateTaskRequest", "UpdateTaskRequest"] {
        let schema = &document["components"]["schemas"][name];
        let required = schema["required"]
            .as_array()
            .expect("o schema deveria declarar campos obrigatórios");

        assert!(!required.contains(&json!("description")), "{name}");
        assert_nullable_string(schema);
    }
}

#[tokio::test]
async fn documents_task_creation_and_optional_description() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;
    assert_eq!(
        document["paths"]["/tasks"]["post"]["operationId"],
        "createTask"
    );
    let schema = &document["components"]["schemas"]["CreateTaskRequest"];
    let required = schema["required"]
        .as_array()
        .expect("o schema deveria declarar campos obrigatórios");
    assert!(required.contains(&json!("list_id")));
    assert!(required.contains(&json!("name")));
    assert!(!required.contains(&json!("description")));
}

#[tokio::test]
async fn documents_task_listing() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;
    let operation = &document["paths"]["/lists/{id}/tasks"]["get"];

    assert_eq!(operation["operationId"], "listTasks");
    assert!(
        operation["responses"]["200"]["content"]["application/json"]["schema"]["$ref"].is_string()
    );
}

#[tokio::test]
async fn documents_task_update() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;
    assert_eq!(
        document["paths"]["/tasks/{id}"]["put"]["operationId"],
        "updateTask"
    );
}

#[tokio::test]
async fn documents_task_deletion_without_success_body() {
    let app = test_app().await;
    let document = json_body(request(&app, "GET", "/openapi.json", "").await).await;
    let operation = &document["paths"]["/tasks/{id}"]["delete"];
    assert_eq!(operation["operationId"], "deleteTask");
    assert!(operation["responses"]["204"]["content"].is_null());
}
`}</Code>
              <p>Este arquivo verifica 6 cenários, entre eles <code>response_description_is_required_and_nullable</code>, <code>request_description_remains_optional_and_nullable</code>, <code>documents_task_creation_and_optional_description</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/tasks/updates.rs</code>}>
              <p>Compare os valores antes e depois da atualização. Assim fica visível que só a operação autorizada altera o campo esperado.</p>
              <Code language="rust" path="src/app/tests/tasks/updates.rs" checkpoint>{`use crate::app::tests::support::{
    create_list_id, create_task, default_page, json_body, request, test_app,
};
use axum::{Router, http::StatusCode};
use serde_json::{Value, json};

async fn original_task(app: &Router) -> Value {
    let list_id = create_list_id(app).await;
    create_task(app, &list_id, "Estudar", Some("Descrição anterior")).await
}

async fn check_update(body: Value, expected_description: Value) {
    let app = test_app().await;
    let original = original_task(&app).await;
    let id = original["id"].as_str().expect("a tarefa deveria ter um ID");
    let response = request(&app, "PUT", &format!("/tasks/{id}"), &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::OK);
    let updated = json_body(response).await;
    assert_eq!(updated["id"], original["id"]);
    assert_eq!(updated["list_id"], original["list_id"]);
    assert_eq!(updated["name"], "Revisar Rust");
    assert_eq!(updated.get("description"), Some(&expected_description));

    let list_id = original["list_id"]
        .as_str()
        .expect("a tarefa deveria pertencer a uma lista");
    let response = request(&app, "GET", &format!("/lists/{list_id}/tasks"), "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([updated])));
}

#[tokio::test]
async fn updates_name_and_description() {
    for text in ["Texto novo", ""] {
        check_update(
            json!({"name":" Revisar Rust ", "description":text}),
            json!(text),
        )
        .await;
    }
}

#[tokio::test]
async fn null_removes_description() {
    check_update(
        json!({"name":"Revisar Rust", "description":null}),
        Value::Null,
    )
    .await;
}

#[tokio::test]
async fn omitted_description_keeps_previous_value() {
    check_update(json!({"name":"Revisar Rust"}), json!("Descrição anterior")).await;
}

#[tokio::test]
async fn returns_not_found_for_missing_task() {
    let app = test_app().await;
    let path = format!("/tasks/{}", uuid::Uuid::new_v4());
    let response = request(&app, "PUT", &path, r#"{"name":"Revisar"}"#).await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(json_body(response).await["code"], "not_found");
}

#[tokio::test]
async fn rejects_invalid_task_id() {
    let app = test_app().await;
    let response = request(&app, "PUT", "/tasks/invalid", r#"{"name":"Revisar"}"#).await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert_eq!(json_body(response).await["code"], "invalid_request");
}

#[tokio::test]
async fn rejects_empty_name_without_changing_task() {
    let app = test_app().await;
    let original = original_task(&app).await;
    let id = original["id"].as_str().expect("a tarefa deveria ter um ID");
    let response = request(&app, "PUT", &format!("/tasks/{id}"), r#"{"name":"   "}"#).await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    let list_id = original["list_id"]
        .as_str()
        .expect("a tarefa deveria pertencer a uma lista");
    let response = request(&app, "GET", &format!("/lists/{list_id}/tasks"), "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([original])));
}

#[tokio::test]
async fn rejects_invalid_description_fields_without_changing_task() {
    let app = test_app().await;
    let original = original_task(&app).await;
    let id = original["id"].as_str().expect("a tarefa deveria ter um ID");
    for body in [
        r#"{"name":"Revisar","descripton":"Novo texto"}"#,
        r#"{"name":"Revisar","description":123}"#,
    ] {
        let response = request(&app, "PUT", &format!("/tasks/{id}"), body).await;
        assert_eq!(response.status(), StatusCode::UNPROCESSABLE_ENTITY);
        assert_eq!(json_body(response).await["code"], "invalid_json");
    }

    let list_id = original["list_id"]
        .as_str()
        .expect("a tarefa deveria pertencer a uma lista");
    let response = request(&app, "GET", &format!("/lists/{list_id}/tasks"), "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([original])));
}
`}</Code>
              <p>Os testes partem de uma tarefa que já tem descrição. Eles verificam substituição por texto, inclusive vazio, remoção com <code>null</code> e preservação quando o campo é omitido. Cada teste consulta a lista depois do <code>PUT</code> para conferir o valor persistido. Os cenários inválidos rejeitam uma chave escrita incorretamente ou um valor que não seja texto nem <code>null</code>.</p>
            </Subchapter>
            <CodeExample language="text" title="Ausência e lista vazia pelo HTTP">{`GET das tarefas de uma lista acessível e vazia → 200, items: []
GET das tarefas de uma lista inacessível        → 404
`}</CodeExample>
            <p>Os testes usam tanto uma lista existente sem tarefas quanto uma identidade ou um ID sem acesso. Assim verificam a diferença que o cliente vê.</p>
            <Glossary terms={["http_tests", "tests", "json"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Agora que podemos criar e listar tarefas pela API, volte ao teste de exclusão de listas. Amplie-o para verificar pelo router o vínculo que o SQLite já protege.</p>
            <Subchapter title={<code>src/app/tests/lists/deletes.rs</code>}>
              <p>Confira o que acontece com o registro escolhido e com os registros que precisam sobreviver à exclusão.</p>
              <Code language="rust" path="src/app/tests/lists/deletes.rs" checkpoint>{`use crate::app::tests::support::{
    create_list_id, create_task, default_page, json_body, request, test_app,
};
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

#[tokio::test]
async fn deleting_list_removes_tasks_and_preserves_other_lists() {
    let app = test_app().await;
    let first = create_list_id(&app).await;
    let second = create_list_id(&app).await;
    let removed_task = create_task(&app, &first, "Estudar", None).await;
    let preserved_task = create_task(&app, &second, "Estudar", None).await;
    let response = request(&app, "DELETE", &format!("/lists/{first}"), "").await;
    assert_eq!(response.status(), StatusCode::NO_CONTENT);

    assert_eq!(
        request(&app, "GET", &format!("/lists/{first}"), "")
            .await
            .status(),
        StatusCode::NOT_FOUND
    );
    let id = removed_task["id"]
        .as_str()
        .expect("a tarefa deveria ter um ID textual");
    assert_eq!(
        request(&app, "DELETE", &format!("/tasks/{id}"), "")
            .await
            .status(),
        StatusCode::NOT_FOUND
    );
    assert_eq!(
        request(&app, "GET", &format!("/lists/{second}"), "")
            .await
            .status(),
        StatusCode::OK
    );

    let response = request(&app, "GET", &format!("/lists/{second}/tasks"), "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(
        json_body(response).await,
        default_page(serde_json::json!([preserved_task]))
    );
}
`}</Code>
              <p>Substitua o arquivo inteiro. O novo teste cria tarefas em duas listas, apaga uma lista e confirma que somente as tarefas ligadas a ela desapareceram.</p>
            </Subchapter>
            <CodeExample language="text" title="Siga a tarefa depois de excluir a lista">{`crie lista → crie tarefa vinculada → DELETE da lista → atualização da antiga tarefa devolve 404
`}</CodeExample>
            <p>A verificação pelo router mostra o efeito da exclusão em cascata para quem usa a API, além da regra que já testamos no SQLite.</p>
            <Glossary terms={["foreign_key", "http_tests", "tests"]} />
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>Inicie a API de novo. Use um token válido e substitua COLE_O_ID_DA_LISTA pelo ID de uma lista criada pela mesma conta.</p>
            <Code language="bash">{`xh POST http://127.0.0.1:8000/tasks "Authorization:Bearer COLE_O_ACCESS_TOKEN" list_id=COLE_O_ID_DA_LISTA name=Estudar
`}</Code>
            <p>Espere 201. A resposta deve trazer o mesmo list_id informado.</p>
            <Code language="bash">{`xh GET http://127.0.0.1:8000/lists/COLE_O_ID_DA_LISTA/tasks "Authorization:Bearer COLE_O_ACCESS_TOKEN"
`}</Code>
            <p>Espere 200 com a página que contém a tarefa.</p>
            <p>Use o ID da tarefa criada no lugar de <code>COLE_O_ID_DA_TAREFA</code>. Primeiro, envie um texto para substituir a descrição.</p>
            <Code language="bash">{`xh PUT http://127.0.0.1:8000/tasks/COLE_O_ID_DA_TAREFA "Authorization:Bearer COLE_O_ACCESS_TOKEN" name=Revisar description="Ler o capítulo"
`}</Code>
            <p>Agora mude só o nome. A resposta deve manter <code>Ler o capítulo</code> em <code>description</code>.</p>
            <Code language="bash">{`xh PUT http://127.0.0.1:8000/tasks/COLE_O_ID_DA_TAREFA "Authorization:Bearer COLE_O_ACCESS_TOKEN" name=Praticar
`}</Code>
            <p>Por fim, envie <code>description:=null</code>. No xh, <code>:=</code> envia o valor como JSON. A resposta deve conter <code>"description": null</code>.</p>
            <Code language="bash">{`xh PUT http://127.0.0.1:8000/tasks/COLE_O_ID_DA_TAREFA "Authorization:Bearer COLE_O_ACCESS_TOKEN" name=Praticar description:=null
`}</Code>
            <Glossary terms={["xh", "jwt", "pagination", "json"]} />
          </Chapter>
          <Chapter {...chapters[10]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 198 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[11]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`src/app/
└── router.rs
src/app/tests/
└── mod.rs
src/app/tests/lists/
└── deletes.rs
src/app/tests/tasks/
├── creation.rs
├── deletes.rs
├── listing.rs
├── mod.rs
├── schemas.rs
└── updates.rs
src/features/task/infra/
└── mod.rs
src/features/task/infra/http/
├── create_task.rs
├── delete_task.rs
├── error.rs
├── list_tasks.rs
├── mod.rs
├── routes.rs
├── task_response.rs
└── update_task.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[12]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
