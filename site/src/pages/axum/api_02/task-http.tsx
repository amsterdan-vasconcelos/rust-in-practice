import { Glossary } from "../../../components/glossary/Glossary"
import { Code } from "../../../components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { LessonReview } from "../../../components/lesson/LessonReview"
import { usePageMetadata } from "../../../usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Integrar comandos tipados aos extratores",
  "Testar fluxo HTTP das duas features",
  "Conferir limites, ordenação e exclusão em cascata"
]

const chapters = {
  state: { id: "inclua-os-servicos-de-tarefas-no-estado", title: "1. Inclua os serviços de tarefas no estado" },
  chapter1: { id: "declare-o-http-de-tarefas-e-prepare-as-respostas", title: "2. Declare o HTTP de tarefas e prepare as respostas" },
  chapter2: { id: "crie-e-consulte-tarefas-por-lista", title: "3. Crie e consulte tarefas por lista" },
  chapter3: { id: "atualize-e-exclua-tarefas", title: "4. Atualize e exclua tarefas" },
  taskRoutes: { id: "monte-as-rotas-da-feature-de-tarefas", title: "5. Monte as rotas da feature de tarefas" },
  chapter4: { id: "ligue-os-servicos-ao-estado-e-ao-router", title: "6. Conecte as rotas de tarefas ao router principal" },
  chapter5: { id: "teste-as-rotas-de-tarefas", title: "7. Prepare o apoio dos testes HTTP de tarefas" },
  testTaskCreation: { id: "teste-http-tarefas-creation", title: "8. Teste a criação de tarefas" },
  testTaskListing: { id: "teste-http-tarefas-listing", title: "9. Teste a listagem de tarefas" },
  testTaskUpdates: { id: "teste-http-tarefas-updates", title: "10. Teste a atualização de tarefas" },
  testTaskDeletes: { id: "teste-http-tarefas-deletes", title: "11. Teste a exclusão de tarefas" },
  chapter6: { id: "teste-paginacao-e-cascata-pelas-rotas", title: "12. Teste a exclusão em cascata" },
  preparePaginationTests: { id: "prepare-os-testes-de-paginacao-http", title: "13. Prepare os testes de paginação HTTP" },
  testHttpPagination: { id: "teste-a-paginacao-http", title: "14. Teste páginas e parâmetros inválidos" },
  chapter7: { id: "confira-esta-versao", title: "15. Confira esta versão" },
  chapter8: { id: "confira-os-arquivos-da-aula", title: "16. Confira os arquivos da aula" },
  chapter9: { id: "experimente-pelo-terminal", title: "17. Experimente pelo terminal" },
  chapter10: { id: "confira-sua-compreensao", title: "18. Confira sua compreensão" },
}

export default function TaskHttpLesson() {
  const { lesson, total, pagination } = getLessonPage("10-task-http")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Continue na pasta lists-and-tasks, a mesma que você criou no começo do curso. Crie os arquivos novos e substitua o conteúdo inteiro dos arquivos já existentes pelos blocos indicados.</p>
          <Chapter {...chapters.state}>
            <p>Os adaptadores HTTP compartilhados já estão disponíveis. Antes dos handlers, complete <code>AppState</code> para que eles também possam acessar <code>TaskServices</code>.</p>
            <Subchapter title={<code>src/app_state.rs</code>}>
              <Code language="rust" path="src/app_state.rs" checkpoint>{`use crate::features::{list::infra::services::ListServices, task::infra::services::TaskServices};
use sqlx::SqlitePool;
use std::sync::Arc;

#[derive(Clone)]
pub struct AppState {
    pub lists: Arc<ListServices>,
    pub tasks: Arc<TaskServices>,
}

impl AppState {
    pub fn new(database: SqlitePool) -> Self {
        Self {
            lists: Arc::new(ListServices::new(database.clone())),
            tasks: Arc::new(TaskServices::new(database)),
        }
    }
}
`}</Code>
              <p>AppState é o estado que o router compartilha com os handlers. Os casos de uso operam por meio dos serviços guardados nele.</p>
            </Subchapter>
            <Glossary terms={["arc", "clone", "state"]} />
          </Chapter>
          <Chapter {...chapters.chapter1}>
            <p>Com o estado pronto, prepare a borda HTTP da feature. Comece pelos módulos, pelo DTO de resposta e pela conversão dos erros de aplicação.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/task/infra/http
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/task/infra/http</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Registre <code>http</code> na infraestrutura da feature e declare seus módulos. Implemente o DTO e o mapeamento de erros antes dos handlers.</p>
            <Subchapter title={<code>src/features/task/infra/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/mod.rs" checkpoint>{`pub mod http;
pub mod repositories;
pub mod services;
`}</Code>
              <p>A feature passa a expor <code>http</code> junto dos módulos de repositórios e serviços.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/http/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/mod.rs" checkpoint>{`mod error;

pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod routes;
pub mod task_response;
pub mod update_task;
`}</Code>
              <p>O módulo privado <code>error</code> concentra conversões para HTTP. Os módulos públicos declaram handlers, o DTO de resposta e o router da feature.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/http/task_response.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/task_response.rs" checkpoint>{`use crate::features::task::domain::task::Task;
use serde::Serialize;

#[derive(Serialize)]
pub struct TaskResponse {
    id: String,
    list_id: String,
    name: String,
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
              <p>TaskResponse devolve id e list_id como strings. A descrição entra no JSON como texto ou null.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/http/error.rs</code>}>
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
            TaskRepositoryError::Busy => Self::ServiceUnavailable,
            _ => Self::Internal,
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
              <p>As conversões mapeiam dados inválidos para 400, lista inexistente para 404 e banco ocupado para 503. As demais falhas do repositório viram 500.</p>
            </Subchapter>
            <Glossary terms={["modules", "dto", "serde", "from_into", "enum_match", "into_response", "http"]} />
          </Chapter>
          <Chapter {...chapters.chapter2}>
            <p>No POST, o corpo inclui list_id. A consulta recebe o ID da lista na URL e a paginação na query string. A mesma lista pode existir e retornar uma página sem itens.</p>
            <Subchapter title={<code>src/features/task/infra/http/create_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/create_task.rs" checkpoint>{`use axum::{Json, extract::State, http::StatusCode};
use serde::Deserialize;

use crate::{
    app_state::AppState,
    features::{
        list::domain::list_id::ListId,
        task::{
            app::usecases::create_task::CreateTaskCommand,
            domain::{task_description::TaskDescription, task_name::TaskName},
            infra::http::task_response::TaskResponse,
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
`}</Code>
              <p><code>ApiJson</code> transforma o DTO do corpo em <code>CreateTaskCommand</code> com ID, nome e descrição validados. O handler chama o serviço e responde 201 com a tarefa criada.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/http/list_tasks.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/list_tasks.rs" checkpoint>{`use axum::{Json, extract::State};

use crate::{
    app_state::AppState,
    features::{list::domain::list_id::ListId, task::infra::http::task_response::TaskResponse},
    infra::http::{
        error::ApiError,
        pagination::{ApiPagination, PageResponse},
        path::ApiPath,
    },
};

pub async fn list_tasks(
    State(state): State<AppState>,
    ApiPath(list_id): ApiPath<ListId>,
    ApiPagination(pagination): ApiPagination,
) -> Result<Json<PageResponse<TaskResponse>>, ApiError> {
    let page = state.tasks.list.execute(list_id, pagination).await?;

    Ok(Json(PageResponse::from_page(page)))
}
`}</Code>
              <p>O handler recebe o <code>ListId</code> da URL e a paginação da query string. O caso de uso retorna a página da lista pedida, que <code>PageResponse</code> transforma em JSON com itens e metadados.</p>
            </Subchapter>
            <Glossary terms={["state", "extractors", "pagination", "path_query", "dto", "serde", "result", "question_mark", "http"]} />
          </Chapter>
          <Chapter {...chapters.chapter3}>
            <p>Com a criação e a consulta prontas, escreva a atualização e a exclusão. O PUT recebe o ID da tarefa e substitui seus dados mutáveis. Para manter a descrição, envie o valor de novo. O DELETE retorna 204 quando a tarefa é removida.</p>
            <Subchapter title={<code>src/features/task/infra/http/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/update_task.rs" checkpoint>{`use axum::{Json, extract::State};
use serde::Deserialize;

use crate::{
    app_state::AppState,
    features::task::{
        app::usecases::update_task::UpdateTaskCommand,
        domain::{task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
        infra::http::task_response::TaskResponse,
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
`}</Code>
              <p>O ID vem da URL e os novos valores vêm do JSON. Uma descrição ausente ou <code>null</code> vira <code>None</code> no comando e remove o valor anterior. O handler devolve a tarefa atualizada ou responde 404 se ela não existir.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/http/delete_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/delete_task.rs" checkpoint>{`use axum::{extract::State, http::StatusCode};

use crate::{
    app_state::AppState,
    features::task::{
        app::interfaces::task_repository::DeleteTaskOutcome, domain::task_id::TaskId,
    },
    infra::http::{error::ApiError, path::ApiPath},
};

pub async fn delete_task(
    State(state): State<AppState>,
    ApiPath(id): ApiPath<TaskId>,
) -> Result<StatusCode, ApiError> {
    let outcome = state.tasks.delete.execute(id).await?;

    match outcome {
        DeleteTaskOutcome::Deleted => Ok(StatusCode::NO_CONTENT),
        DeleteTaskOutcome::NotFound => Err(ApiError::NotFound("tarefa não encontrada".to_string())),
    }
}
`}</Code>
              <p>O handler recebe um <code>TaskId</code> validado e chama o caso de uso. <code>Deleted</code> vira 204 sem corpo e <code>NotFound</code> vira 404 com erro em JSON.</p>
            </Subchapter>
            <Glossary terms={["state", "extractors", "dto", "option", "enum_match", "result", "question_mark", "http", "into_response"]} />
          </Chapter>
          <Chapter {...chapters.taskRoutes}>
            <p>Com os handlers prontos, reúna as operações no router de tarefas. O router principal vai receber este conjunto de rotas na próxima etapa.</p>
            <Subchapter title={<code>src/features/task/infra/http/routes.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/routes.rs" checkpoint>{`use crate::{
    app_state::AppState,
    features::task::infra::http::{create_task, delete_task, list_tasks, update_task},
};
use axum::{
    Router,
    routing::{get, post, put},
};
pub fn router() -> Router<AppState> {
    Router::new()
        .route("/tasks", post(create_task::create_task))
        .route(
            "/tasks/{id}",
            put(update_task::update_task).delete(delete_task::delete_task),
        )
        .route("/lists/{id}/tasks", get(list_tasks::list_tasks))
}
`}</Code>
              <p>O router registra <code>POST /tasks</code>, <code>PUT</code> e <code>DELETE</code> em <code>/tasks/&#123;id&#125;</code> e a listagem em <code>GET /lists/&#123;id&#125;/tasks</code>. A URL da listagem identifica a lista que deve ser consultada.</p>
            </Subchapter>
            <Glossary terms={["router", "http", "path_query"]} />
          </Chapter>
          <Chapter {...chapters.chapter4}>
            <p>Com os dois routers de feature prontos, conecte-os no router principal. Ele passa o estado atualizado para todos os handlers.</p>
            <Subchapter title={<code>src/app/router.rs</code>}>
              <Code language="rust" path="src/app/router.rs" checkpoint>{`use axum::Router;

use crate::{
    app_state::AppState,
    features::{
        list::infra::http::routes as list_routes, task::infra::http::routes as task_routes,
    },
    infra::http::error::ApiError,
};

pub fn router(state: AppState) -> Router {
    Router::new()
        .merge(list_routes::router())
        .merge(task_routes::router())
        .route(
            "/health",
            axum::routing::get(|| async { "API funcionando" }),
        )
        .fallback(|| async { ApiError::NotFound("rota não encontrada".to_string()) })
        .method_not_allowed_fallback(|| async { ApiError::MethodNotAllowed })
        .with_state(state)
}
`}</Code>
              <p>O router principal passa a combinar as rotas de listas e tarefas. <code>with_state</code> entrega a mesma instância de <code>AppState</code> às duas features.</p>
            </Subchapter>
            <Glossary terms={["router", "state", "http"]} />
          </Chapter>
          <Chapter {...chapters.chapter5}>
            <p>Com as rotas de tarefas no router principal, prepare os módulos e o helper usado para cadastrar tarefas nos testes.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/app/tests/tasks
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/app/tests/tasks</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <Code language="rust" path="src/app/tests/mod.rs">{`mod errors;
mod lists;
mod support;
mod tasks;
`}</Code>
              <p>Registre <code>tasks</code> para incluir os novos testes HTTP ao lado da suíte de listas.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/tasks/mod.rs</code>}>
              <Code language="rust" path="src/app/tests/tasks/mod.rs" checkpoint>{`mod creation;
mod deletes;
mod listing;
mod updates;
`}</Code>
              <p>O módulo declara os cenários HTTP das quatro operações de tarefas.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/support.rs</code>}>
              <Code language="rust" path="src/app/tests/support.rs" checkpoint>{`use crate::{
    app::router::router, app_state::AppState, infra::database::sqlite::connection::open_database,
};
use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, Response, StatusCode},
};
use serde_json::{Value, json};
use sqlx::SqlitePool;
use tower::ServiceExt;
pub async fn test_app() -> Router {
    test_app_with_database().await.0
}

pub async fn test_app_with_database() -> (Router, SqlitePool) {
    let database = open_database(":memory:")
        .await
        .expect("o banco deveria abrir");
    (router(AppState::new(database.clone())), database)
}

pub async fn request(app: &Router, method: &str, uri: &str, body: &str) -> Response<Body> {
    app.clone()
        .oneshot(
            Request::builder()
                .method(method)
                .uri(uri)
                .header("content-type", "application/json")
                .body(Body::from(body.to_owned()))
                .expect("a requisição deveria ser válida"),
        )
        .await
        .expect("o router deveria responder")
}

pub async fn json_body(response: Response<Body>) -> Value {
    let content_type = response
        .headers()
        .get("content-type")
        .expect("a resposta JSON deveria informar Content-Type");
    assert_eq!(content_type, "application/json");
    let bytes = to_bytes(response.into_body(), 1024 * 1024)
        .await
        .expect("o corpo deveria ser legível");
    serde_json::from_slice(&bytes).expect("a resposta deveria conter JSON")
}

pub fn default_page(items: Value) -> Value {
    json!({"items":items,"pagination":{"limit":50,"offset":0,"has_more":false}})
}

pub async fn create_list(app: &Router, name: &str) -> Value {
    let body = json!({"name": name});
    let response = request(app, "POST", "/lists", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}

pub async fn create_list_id(app: &Router) -> String {
    create_list(app, "Escola").await["id"]
        .as_str()
        .expect("a lista deveria ter um ID textual")
        .to_owned()
}

pub async fn create_task(
    app: &Router,
    list_id: &str,
    name: &str,
    description: Option<&str>,
) -> Value {
    let body = json!({"list_id": list_id, "name": name, "description": description});
    let response = request(app, "POST", "/tasks", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}
`}</Code>
              <p>Este arquivo prepara dados e funções de apoio para que os cenários de teste possam se concentrar no resultado da operação.</p>
            </Subchapter>
            <Glossary terms={["modules", "http_tests", "memory_db", "router", "tokio", "json"]} />
          </Chapter>
          <Chapter {...chapters.testTaskCreation}>
            <p>Com o apoio no lugar, confira a criação e as respostas para dados inválidos ou uma lista ausente.</p>
            <Subchapter title={<code>src/app/tests/tasks/creation.rs</code>}>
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
              <p>O helper verifica o corpo da resposta de criação. Os cenários cobrem descrições opcionais e rejeições por lista ausente ou excluída, ID inválido e nome vazio.</p>
            </Subchapter>
            <Glossary terms={["http", "http_tests", "path_query", "json", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testTaskListing}>
            <p>Depois de criar tarefas, confira que o GET usa o ID da lista e devolve uma coleção na ordem esperada.</p>
            <Subchapter title={<code>src/app/tests/tasks/listing.rs</code>}>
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
              <p>Os testes garantem que a resposta só inclui tarefas da lista pedida. Eles também distinguem página vazia, lista inexistente e ID inválido.</p>
            </Subchapter>
            <Glossary terms={["http", "http_tests", "path_query", "json", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testTaskUpdates}>
            <p>Depois da consulta, verifique a substituição dos campos e a resposta para IDs ausentes.</p>
            <Subchapter title={<code>src/app/tests/tasks/updates.rs</code>}>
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
    check_update(
        json!({"name":" Revisar Rust ", "description":"Texto novo"}),
        json!("Texto novo"),
    )
    .await;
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
async fn omitted_description_removes_previous_value() {
    check_update(json!({"name":"Revisar Rust"}), Value::Null).await;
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
async fn rejects_misspelled_description_without_changing_task() {
    let app = test_app().await;
    let original = original_task(&app).await;
    let id = original["id"].as_str().expect("a tarefa deveria ter um ID");
    let response = request(
        &app,
        "PUT",
        &format!("/tasks/{id}"),
        r#"{"name":"Revisar","descripton":"Novo texto"}"#,
    )
    .await;

    assert_eq!(response.status(), StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(json_body(response).await["code"], "invalid_json");

    let list_id = original["list_id"]
        .as_str()
        .expect("a tarefa deveria pertencer a uma lista");
    let response = request(&app, "GET", &format!("/lists/{list_id}/tasks"), "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([original])));
}
`}</Code>
              <p>Os casos conferem a alteração dos campos, a remoção da descrição com <code>null</code> ou omissão e as respostas para IDs e corpos inválidos. Após uma atualização rejeitada, a tarefa continua com os valores originais.</p>
            </Subchapter>
            <Glossary terms={["http", "http_tests", "path_query", "json", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testTaskDeletes}>
            <p>Por fim, confira que o DELETE remove a tarefa selecionada e informa quando ela já está ausente.</p>
            <Subchapter title={<code>src/app/tests/tasks/deletes.rs</code>}>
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
              <p>Os testes conferem 204 para a remoção seletiva, 404 para uma tarefa ausente e 400 para um ID que não pode ser interpretado.</p>
            </Subchapter>
            <Glossary terms={["http", "http_tests", "path_query", "json", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter6}>
            <p>Com a exclusão individual verificada, confira o efeito de apagar a lista inteira pelo router.</p>
            <Subchapter title={<code>src/app/tests/lists/deletes.rs</code>}>
              <Code language="rust" path="src/app/tests/lists/deletes.rs" checkpoint>{`use crate::app::tests::support::{
    create_list_id, create_task, default_page, json_body, request, test_app,
};
use axum::{body::to_bytes, http::StatusCode};
#[tokio::test]
async fn deletes_list_and_returns_not_found_afterwards() {
    let app = test_app().await;
    let id = create_list_id(&app).await;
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
              <p>O novo cenário exclui uma lista pelo HTTP e confirma que a tarefa vinculada também sumiu. Em seguida, consulta outra lista e suas tarefas para verificar que elas foram preservadas.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "http", "foreign_key", "tests", "tokio"]} />
          </Chapter>
          <Chapter {...chapters.preparePaginationTests}>
            <p>Com o vínculo entre listas e tarefas coberto, prepare dados reais para exercitar os limites das páginas.</p>
            <Subchapter title="Crie a pasta dos testes de paginação">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/app/tests/pagination
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/app/tests/pagination</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <Code language="rust" path="src/app/tests/mod.rs" checkpoint>{`mod errors;
mod lists;
mod pagination;
mod support;
mod tasks;
`}</Code>
              <p>O novo módulo <code>pagination</code> reúne cenários compartilhados de paginação. As suítes de listas, tarefas e erros continuam registradas.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/pagination/mod.rs</code>}>
              <Code language="rust" path="src/app/tests/pagination/mod.rs" checkpoint>{`mod pages;
mod support;
mod validation;
`}</Code>
              <p><code>support</code> prepara os registros. <code>pages</code> exercita as páginas válidas e <code>validation</code> cobre as consultas rejeitadas.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/pagination/support.rs</code>}>
              <Code language="rust" path="src/app/tests/pagination/support.rs" checkpoint>{`use crate::{
    app::router::router,
    app_state::AppState,
    features::{
        list::{
            app::interfaces::list_repository::ListRepository,
            domain::{list::List, list_id::ListId, list_name::ListName},
            infra::repositories::sqlite::sqlite_list_repository::SqliteListRepository,
        },
        task::{
            app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository},
            domain::{task::Task, task_id::TaskId, task_name::TaskName},
            infra::repositories::sqlite::sqlite_task_repository::SqliteTaskRepository,
        },
    },
    infra::database::sqlite::connection::open_database,
};

use axum::Router;
use serde_json::Value;

pub async fn seeded_collections(count: usize) -> (Router, Vec<String>) {
    assert!(
        count >= 2,
        "a fixture de paginação precisa de pelo menos duas listas"
    );
    let database = open_database(":memory:")
        .await
        .expect("o banco deveria abrir");
    let lists = SqliteListRepository::new(database.clone());
    let tasks = SqliteTaskRepository::new(database.clone());
    let ids: Vec<_> = (0..count)
        .map(|i| format!("00000000-0000-4000-8000-{i:012x}"))
        .collect();
    for i in (0..count).rev() {
        lists
            .save(&List {
                id: ids[i].parse::<ListId>().expect("o ID deveria ser válido"),
                name: ListName::try_from(format!("Item {:03}", i / 2))
                    .expect("o nome deveria ser válido"),
            })
            .await
            .expect("a lista deveria ser salva");
    }
    for i in (0..count).rev() {
        let outcome = tasks
            .save(&Task {
                id: ids[i].parse::<TaskId>().expect("o ID deveria ser válido"),
                list_id: ids[0].parse().expect("o ID da lista deveria ser válido"),
                name: TaskName::try_from(format!("Item {:03}", i / 2))
                    .expect("o nome deveria ser válido"),
                description: None,
            })
            .await
            .expect("a tarefa deveria ser salva");
        assert_eq!(outcome, SaveTaskOutcome::Created);
    }
    let outcome = tasks
        .save(&Task {
            id: TaskId::new(),
            list_id: ids[1].parse().expect("o ID deveria ser válido"),
            name: TaskName::try_from("AAA de outra lista".to_string())
                .expect("o nome deveria ser válido"),
            description: None,
        })
        .await
        .expect("a tarefa de outra lista deveria ser salva");
    assert_eq!(outcome, SaveTaskOutcome::Created);
    (router(AppState::new(database)), ids)
}

pub fn item_ids(page: &Value) -> Vec<String> {
    page["items"]
        .as_array()
        .expect("items deveria ser um array")
        .iter()
        .map(|item| {
            item["id"]
                .as_str()
                .expect("o ID deveria ser texto")
                .to_string()
        })
        .collect()
}
`}</Code>
              <p>O helper grava IDs conhecidos em ordem inversa e repete nomes para testar o desempate. Também grava uma tarefa em outra lista para conferir que a listagem fica restrita ao ID solicitado.</p>
            </Subchapter>
            <Glossary terms={["modules", "http_tests", "pagination", "memory_db", "sqlx", "tokio"]} />
          </Chapter>
          <Chapter {...chapters.testHttpPagination}>
            <p>Com o apoio pronto, envie requisições ao router para conferir as páginas e os parâmetros rejeitados.</p>
            <Subchapter title={<code>src/app/tests/pagination/pages.rs</code>}>
              <Code language="rust" path="src/app/tests/pagination/pages.rs" checkpoint>{`use crate::app::tests::{
    pagination::support::{item_ids, seeded_collections},
    support::{create_list_id, json_body, request, test_app},
};
use axum::http::StatusCode;
use serde_json::json;

#[tokio::test]
async fn paginates_both_collections_in_name_and_id_order() {
    let (app, ids) = seeded_collections(5).await;
    for path in ["/lists".to_string(), format!("/lists/{}/tasks", ids[0])] {
        for (offset, limit, expected, has_more) in [
            (0, 2, &ids[0..2], true),
            (2, 2, &ids[2..4], true),
            (4, 2, &ids[4..5], false),
            (3, 2, &ids[3..5], false),
            (5, 2, &ids[5..], false),
            (u32::MAX, 2, &ids[5..], false),
        ] {
            let uri = format!("{path}?limit={limit}&offset={offset}");
            let response = request(&app, "GET", &uri, "").await;
            assert_eq!(response.status(), StatusCode::OK, "{uri}");
            let page = json_body(response).await;
            assert_eq!(item_ids(&page), expected, "{uri}");
            assert_eq!(
                page["pagination"],
                json!({"limit": limit, "offset": offset, "has_more": has_more})
            );
        }
    }
}

#[tokio::test]
async fn defaults_and_maximum_limit_bound_responses() {
    let (app, ids) = seeded_collections(105).await;
    for path in ["/lists".to_string(), format!("/lists/{}/tasks", ids[0])] {
        for (query, limit, offset, has_more) in [
            ("", 50, 0, true),
            ("?offset=5", 50, 5, true),
            ("?limit=100", 100, 0, true),
            ("?limit=100&offset=5", 100, 5, false),
            ("?limit=1", 1, 0, true),
        ] {
            let uri = format!("{path}{query}");
            let response = request(&app, "GET", &uri, "").await;
            assert_eq!(response.status(), StatusCode::OK, "{uri}");
            let page = json_body(response).await;
            assert_eq!(item_ids(&page), ids[offset..offset + limit]);
            assert_eq!(
                page["pagination"],
                json!({"limit": limit, "offset": offset, "has_more": has_more})
            );
        }
    }
}

#[tokio::test]
async fn empty_pages_are_distinguished_from_missing_lists() {
    let app = test_app().await;
    let id = create_list_id(&app).await;
    let path = format!("/lists/{id}/tasks?limit=2&offset=100");
    let response = request(&app, "GET", &path, "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(
        json_body(response).await,
        json!({"items": [], "pagination": {"limit": 2, "offset": 100, "has_more": false}})
    );

    assert_eq!(
        request(&app, "DELETE", &format!("/lists/{id}"), "")
            .await
            .status(),
        StatusCode::NO_CONTENT
    );
    let response = request(&app, "GET", &path, "").await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(json_body(response).await["code"], "not_found");
}
`}</Code>
              <p>Os cenários verificam a ordem por nome e ID, os limites padrão e máximo, o <code>has_more</code> e a diferença entre página vazia e lista inexistente.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/pagination/validation.rs</code>}>
              <Code language="rust" path="src/app/tests/pagination/validation.rs" checkpoint>{`use crate::app::tests::support::{json_body, request, test_app};
use axum::http::StatusCode;

#[tokio::test]
async fn rejects_invalid_queries_with_json_errors_before_handlers() {
    let app = test_app().await;
    let missing = uuid::Uuid::new_v4();
    for path in ["/lists".to_string(), format!("/lists/{missing}/tasks")] {
        for query in [
            "limit=0",
            "limit=101",
            "limit=-1",
            "limit=abc",
            "limit=4294967296",
            "offset=-1",
            "offset=4294967296",
            "offset=abc",
            "offset=1.5",
            "limit=",
            "offset=",
            "limit=1&limit=2",
            "offset=1&offset=2",
            "skip=1",
        ] {
            let uri = format!("{path}?{query}");
            let response = request(&app, "GET", &uri, "").await;
            assert_eq!(response.status(), StatusCode::BAD_REQUEST, "{uri}");
            assert_eq!(json_body(response).await["code"], "invalid_request");
        }
    }
}
`}</Code>
              <p>Os testes passam consultas inválidas ao router e conferem a resposta JSON 400 devolvida pelo extrator, antes de o handler receber a paginação.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "pagination", "path_query", "http", "json", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter7}>
            <p>Com os arquivos desta aula no lugar, execute os comandos abaixo.</p>
            <p>Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p><code>--check</code> pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resultado esperado é 128 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter8}>
            <p>Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.</p>
            <Code language="text">{`lists-and-tasks/
└── src/
    ├── app/
    │   ├── mod.rs
    │   ├── router.rs
    │   └── tests/
    │       ├── errors.rs
    │       ├── lists/
    │       │   ├── creation.rs
    │       │   ├── deletes.rs
    │       │   ├── listing.rs
    │       │   ├── mod.rs
    │       │   └── updates.rs
    │       ├── mod.rs
    │       ├── pagination/
    │       │   ├── mod.rs
    │       │   ├── pages.rs
    │       │   ├── support.rs
    │       │   └── validation.rs
    │       ├── support.rs
    │       └── tasks/
    │           ├── creation.rs
    │           ├── deletes.rs
    │           ├── listing.rs
    │           ├── mod.rs
    │           └── updates.rs
    ├── app_state.rs
    ├── features/
    │   └── task/
    │       └── infra/
    │           ├── http/
    │           │   ├── create_task.rs
    │           │   ├── delete_task.rs
    │           │   ├── error.rs
    │           │   ├── list_tasks.rs
    │           │   ├── mod.rs
    │           │   ├── routes.rs
    │           │   ├── task_response.rs
    │           │   └── update_task.rs
    │           ├── mod.rs
    │           └── services.rs
    └── main.rs
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter9}>
            <p>Com os testes passando, faça uma requisição ao servidor local e compare o status e o corpo da resposta.</p>
            <p>Na pasta lists-and-tasks, inicie o servidor e use outro terminal para os comandos abaixo. Se precisar de uma lista nova, crie primeiro uma lista de teste.</p>
            <Code language="bash">{`cargo run
`}</Code>
            <p>Deixe este processo rodando para que o servidor possa receber os comandos do próximo terminal.</p>
            <Code language="bash">{`xh --print=hb POST http://127.0.0.1:3000/lists name=Estudos
`}</Code>
            <p>Copie o <code>id</code> retornado e substitua <code>ID_DA_LISTA</code> nos dois comandos seguintes pelo mesmo UUID.</p>
            <Code language="bash">{`xh --print=hb POST http://127.0.0.1:3000/tasks list_id=ID_DA_LISTA "name=Estudar Rust"
`}</Code>
            <p>O campo <code>list_id</code> vincula a tarefa à lista. As aspas em <code>"name=Estudar Rust"</code> mantêm o nome com espaços em um único argumento. A criação deve retornar 201.</p>
            <Code language="bash">{`xh --print=hb GET http://127.0.0.1:3000/lists/ID_DA_LISTA/tasks limit==2 offset==0
`}</Code>
            <p>A consulta deve retornar 200 e trazer a tarefa em <code>items</code>. Ao terminar, pare o servidor com Ctrl+C.</p>
            <Glossary terms={["cargo_commands", "xh", "http", "path_query", "json_format"]} />
          </Chapter>
          <Chapter {...chapters.chapter10}>
            <p>Depois de experimentar as rotas, revise o efeito das validações e das operações sobre os registros.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
