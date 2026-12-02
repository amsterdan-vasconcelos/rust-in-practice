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
  "Ler JSON com os extratores nativos do Axum",
  "Entregar os serviços às rotas com State e Arc",
  "Escolher como devolver status, cabeçalhos e corpo",
  "Montar a rota de criação e conferir sua resposta",
]

const chapters = {
  prepareAsDependenciasDoServidor: { id: "1-prepare-as-dependencias-do-servidor", title: "1. Prepare as dependências do servidor" },
  declareOsModulosHttp: { id: "2-declare-os-modulos-http", title: "2. Declare os módulos HTTP" },
  escrevaOHandler: { id: "3-escreva-o-handler-e-monte-o-servidor", title: "3. Escreva o handler de criação" },
  entendaAsRespostas: { id: "4-entenda-as-respostas-do-axum", title: "4. Entenda as respostas do Axum" },
  registreARota: { id: "registre-a-rota-de-criacao", title: "5. Registre a rota de criação" },
  monteOServidor: { id: "5-monte-o-servidor", title: "6. Monte o router e inicie o servidor" },
  acrescenteERodeOsTestes: { id: "4-acrescente-e-rode-os-testes", title: "7. Prepare os testes HTTP" },
  testeCriacao: { id: "teste-a-criacao-http", title: "8. Teste a criação pelo router" },
  testeErrosDeCriacao: { id: "teste-os-erros-de-criacao-http", title: "9. Teste os erros da criação" },
  rodeASuite: { id: "rode-a-suite-de-testes", title: "10. Rode a suíte de testes" },
  confiraSuaArvoreDeArquivos: { id: "5-confira-sua-arvore-de-arquivos", title: "11. Confira sua árvore de arquivos" },
  experimenteComXh: { id: "experimente-com-xh", title: "12. Experimente a rota com xh" },
  review: { id: "confira-sua-compreensao", title: "13. Confira sua compreensão" },
}

export default function HttpCreateLesson() {
  const { lesson, total, pagination } = getLessonPage("06-http-create")
  usePageMetadata(lesson.title + " · API 01 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout
      navigation={lessonGroups}
      outline={[objectivesSection, ...Object.values(chapters)]}
    >
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Chegamos à primeira rota. Com <code>POST /tasks</code>, o cliente envia o nome e a descrição em JSON e recebe a tarefa criada.</p>
          <p>Todos os caminhos e comandos abaixo partem de <code>tasks-api</code>. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.</p>
          <Chapter {...chapters.prepareAsDependenciasDoServidor}>
            <p>Para receber requisições e converter JSON, acrescente Axum e Serde ao manifesto. O Tokio também entra em <code>[dependencies]</code>, pois agora o executável precisa dele para rodar o servidor.</p>
            <Subchapter id="cargo-toml-servidor" title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml">{`[package]
name = "tasks-api"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8.9"
serde = { version = "1", features = ["derive"] }
sqlx = { version = "0.9.1", default-features = false, features = ["runtime-tokio", "sqlite"] }
tokio = { version = "1", features = ["macros", "rt-multi-thread", "net"] }
uuid = { version = "1", features = ["v4"] }
`}</Code>
              <ul>
                <li>No Serde, <code>derive</code> habilita <code>#[derive(Serialize)]</code> e <code>#[derive(Deserialize)]</code> para os tipos que entram ou saem como JSON.</li>
                <li>No Tokio, <code>macros</code> fornece <code>#[tokio::main]</code> para iniciar o runtime e <code>#[tokio::test]</code> para os testes. <code>rt-multi-thread</code> habilita o runtime com várias threads usado pelo servidor. <code>net</code> disponibiliza <code>TcpListener</code> para escutar conexões.</li>
                <li>O SQLx mantém <code>runtime-tokio</code> para executar pelo Tokio, <code>sqlite</code> para acessar o banco. <code>uuid</code> mantém <code>v4</code> para gerar IDs.</li>
              </ul>
              <p>Substitua o arquivo inteiro para mover o Tokio de <code>[dev-dependencies]</code> para <code>[dependencies]</code>. O Cargo baixa e compila as bibliotecas quando você rodar <code>cargo test</code> ou <code>cargo run</code>.</p>
            </Subchapter>
            <Glossary terms={["cargo_features", "router", "tokio", "serde"]} />
          </Chapter>
          <Chapter {...chapters.declareOsModulosHttp}>
            <p>Com o manifesto salvo, prepare a estrutura da feature que vai receber o adaptador HTTP.</p>
            <Code language="bash">{`mkdir -p src/features/task/infra/http/axum
`}</Code>
            <p>Esse caminho reúne os arquivos do Axum na infraestrutura da feature de tarefas.</p>
            <Subchapter id="src-features-task-infra-mod-rs" title={<code>src/features/task/infra/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/mod.rs" checkpoint>{`pub mod http;
pub mod repositories;
pub mod services;
`}</Code>
              <p>A infraestrutura da feature passa a expor <code>http</code> ao lado de <code>repositories</code> e <code>services</code>.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-http-mod-rs" title={<code>src/features/task/infra/http/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/mod.rs" checkpoint>{`pub mod axum;
`}</Code>
              <p>O Axum fica em um módulo próprio dentro de <code>http</code>. Outro framework pode ter um adaptador ao lado de <code>axum</code>, chamando os mesmos casos de uso.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-http-axum-mod-rs" title={<code>src/features/task/infra/http/axum/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/mod.rs" checkpoint>{`pub mod create_task;
pub mod routes;
pub mod task_response;
`}</Code>
              <p>Cada linha declara um dos arquivos HTTP que vamos criar a seguir.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules"]} />
          </Chapter>
          <Chapter {...chapters.escrevaOHandler}>
            <p>Antes de registrar a rota, vamos definir o JSON de saída e escrever a função que recebe a requisição e chama o caso de uso de criação.</p>
            <Subchapter id="src-features-task-infra-http-task-response-rs" title={<code>src/features/task/infra/http/axum/task_response.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/task_response.rs" checkpoint>{`use serde::Serialize;

use crate::features::task::domain::task::Task;

#[derive(Serialize)]
pub struct TaskResponse {
    id: String,
    name: String,
    description: Option<String>,
}

impl From<Task> for TaskResponse {
    fn from(task: Task) -> Self {
        Self {
            id: task.id,
            name: task.name,
            description: task.description,
        }
    }
}
`}</Code>
              <p><code>#[derive(Serialize)]</code> permite produzir JSON a partir da resposta. <code>From&lt;Task&gt; for TaskResponse</code> define como os campos vão da entidade para a resposta. Por isso, no handler, podemos escrever <code>task.into()</code> quando o tipo esperado é <code>TaskResponse</code>.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-http-create-task-rs" title={<code>src/features/task/infra/http/axum/create_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/create_task.rs" checkpoint>{`use std::sync::Arc;

use axum::{Json, extract::State, http::StatusCode};
use serde::Deserialize;

use crate::features::task::{
    domain::task::{validate_description, validate_name},
    infra::{http::axum::task_response::TaskResponse, services::TaskServices},
};

#[derive(Deserialize)]
pub struct CreateTaskRequest {
    name: String,
    description: Option<String>,
}

pub async fn create_task(
    State(services): State<Arc<TaskServices>>,
    Json(request): Json<CreateTaskRequest>,
) -> Result<(StatusCode, Json<TaskResponse>), (StatusCode, String)> {
    let name = validate_name(request.name).map_err(|message| (StatusCode::BAD_REQUEST, message))?;

    let description = match request.description {
        Some(text) => {
            Some(validate_description(text).map_err(|message| (StatusCode::BAD_REQUEST, message))?)
        }
        None => None,
    };

    let task = services
        .create
        .execute(name, description)
        .await
        .map_err(|_| {
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                "não foi possível criar a tarefa".to_string(),
            )
        })?;

    Ok((StatusCode::CREATED, Json(task.into())))
}
`}</Code>
              <p><code>CreateTaskRequest</code> representa a entrada. <code>#[derive(Deserialize)]</code> permite preencher seus campos a partir do JSON enviado pelo cliente. O Axum chama o handler com os serviços em <code>State</code> e a entrada em <code>Json</code>. O argumento <code>Json</code> fica por último porque lê o corpo da requisição.</p>
              <p>O <code>Arc&lt;TaskServices&gt;</code> dá às requisições acesso aos mesmos serviços. O handler transforma falhas de validação em status 400. Depois da validação, chama o caso de uso. Se a execução falhar, responde 500. Quando a gravação dá certo, devolve a tarefa em JSON com status 201.</p>
            </Subchapter>
            <Glossary terms={["dto", "serde", "from_into", "state", "extractors", "json", "arc", "map_err", "question_mark", "into_response"]} />
          </Chapter>
          <Chapter {...chapters.entendaAsRespostas}>
            <p>O handler já devolve uma tupla com status e JSON no caso de sucesso. Antes de ligar a função à rota, vamos ver como o Axum monta essa resposta e quais retornos servem para outros casos. Os exemplos deste capítulo são independentes e servem para experimentar esses formatos.</p>
            <Subchapter title="Retorne um tipo que implemente IntoResponse">
              <p>No Axum, o retorno de um handler precisa implementar <code>IntoResponse</code>. O método <code>into_response()</code> converte o valor em <code>Response</code>, que contém o status HTTP, os cabeçalhos e o corpo. A escolha do tipo determina que partes o Axum preenche.</p>
              <ul>
                <li><code>()</code> retorna <code>200 OK</code> com corpo vazio. Para indicar a ausência de conteúdo com status <code>204</code>, retorne <code>StatusCode::NO_CONTENT</code> ou <code>NoContent</code>.</li>
                <li><code>&amp;str</code> estático e <code>String</code> retornam texto com <code>text/plain; charset=utf-8</code>. Um <code>Vec&lt;u8&gt;</code> retorna bytes com <code>application/octet-stream</code>.</li>
                <li><code>Json&lt;T&gt;</code> serializa um valor que implementa <code>Serialize</code> e envia <code>application/json</code>. Quando a conversão dá certo, o status padrão é <code>200 OK</code>.</li>
                <li><code>Html</code> envia um corpo HTML com <code>text/html; charset=utf-8</code>. <code>Redirect::to</code> envia <code>303 See Other</code> com o cabeçalho <code>Location</code>.</li>
              </ul>
              <Code language="rust">{`use axum::{Json, http::StatusCode, response::Html};

async fn health() -> &'static str {
    "API funcionando"
}

async fn task_names() -> Json<[&'static str; 1]> {
    Json(["Estudar Rust"])
}

async fn help() -> Html<&'static str> {
    Html("<h1>Guia de tarefas</h1>")
}

async fn removed() -> StatusCode {
    StatusCode::NO_CONTENT
}
`}</Code>
              <p>Cada função entrega uma parte diferente da resposta. <code>health</code> devolve texto, <code>task_names</code> devolve JSON, <code>help</code> devolve HTML e <code>removed</code> envia o status <code>204</code> com corpo vazio.</p>
            </Subchapter>
            <Subchapter title="Combine status, cabeçalhos e corpo">
              <p>Na tupla <code>(StatusCode::CREATED, Json(task.into()))</code>, o status troca o <code>200</code> padrão por <code>201</code> e o <code>Json</code> fornece o corpo e o tipo do conteúdo. O último item da tupla é a resposta base. Você também pode usar <code>(cabeçalhos, corpo)</code> para manter o status da resposta base, ou <code>(status, cabeçalhos, corpo)</code> para escolher o status.</p>
              <Code language="rust">{`use axum::{
    Json,
    http::{StatusCode, header},
    response::IntoResponse,
};

async fn task_summary() -> impl IntoResponse {
    (
        StatusCode::OK,
        [(header::CACHE_CONTROL, "no-store")],
        Json(["Estudar Rust"]),
    )
}
`}</Code>
              <p>O valor acima envia <code>200 OK</code>, <code>Cache-Control: no-store</code> e um array JSON. Um <code>HeaderMap</code> também pode ocupar a posição dos cabeçalhos. Esses itens implementam <code>IntoResponseParts</code>, a trait para acrescentar cabeçalhos e extensões da resposta. O status explícito fica no primeiro item, e a resposta base fica no último.</p>
            </Subchapter>
            <Subchapter title="Escolha o retorno quando houver mais de um resultado">
              <p>Na assinatura de <code>create_task</code>, o <code>Result</code> separa dois tipos concretos. No <code>Ok</code>, o Axum converte <code>(StatusCode, Json&lt;TaskResponse&gt;)</code> em resposta. No <code>Err</code>, converte <code>(StatusCode, String)</code> em status com corpo de texto. Como o tipo de erro está escrito na assinatura, o Rust sabe que erro propagar com <code>?</code>.</p>
              <p><code>impl IntoResponse</code> abrevia a assinatura quando todos os caminhos retornam o mesmo tipo concreto. Para escolher entre tipos diferentes em um <code>if</code> ou <code>match</code>, você pode declarar <code>Response</code> e chamar <code>.into_response()</code> em cada ramo.</p>
              <Code language="rust">{`use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};

fn task_lookup(name: Option<String>) -> Response {
    match name {
        Some(name) => Json(name).into_response(),
        None => (StatusCode::NOT_FOUND, "tarefa não encontrada").into_response(),
    }
}
`}</Code>
              <p>Os dois ramos agora devolvem <code>Response</code>. Quando precisar montar a resposta manualmente, <code>Response::builder()</code> permite definir status, cabeçalhos e corpo. Um tipo de erro próprio também pode implementar <code>IntoResponse</code> para concentrar essa conversão e reutilizá-la entre handlers.</p>
              <p><a href="https://docs.rs/axum/latest/axum/response/index.html">Respostas na documentação do Axum</a> · <a href="https://docs.rs/axum/0.8.9/axum/response/trait.IntoResponseParts.html">Referência de IntoResponseParts</a></p>
            </Subchapter>
            <Glossary terms={["into_response", "http", "json_format", "result"]} />
          </Chapter>
          <Chapter {...chapters.registreARota}>
            <p>O handler já sabe criar a tarefa e montar a resposta. Agora conecte esse handler ao método e ao caminho HTTP na feature.</p>
            <Subchapter id="src-features-task-infra-http-routes-rs" title={<code>src/features/task/infra/http/axum/routes.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/routes.rs" checkpoint>{`use crate::features::task::infra::{http::axum::create_task::create_task, services::TaskServices};

use axum::{Router, routing::post};
use std::sync::Arc;

pub fn router() -> Router<Arc<TaskServices>> {
    Router::new().route("/tasks", post(create_task))
}
`}</Code>
              <p><code>post(create_task)</code> diz ao Axum qual handler atende a <code>POST /tasks</code>. O tipo <code>Router&lt;Arc&lt;TaskServices&gt;&gt;</code> ainda pede que o estado seja fornecido.</p>
            </Subchapter>
            <Glossary terms={["router", "http", "state"]} />
          </Chapter>
          <Chapter {...chapters.monteOServidor}>
            <p>Com o <code>POST /tasks</code> registrado na feature, monte o router da aplicação. Depois ligue esse router ao servidor que recebe as requisições.</p>
            <Code language="bash">{`mkdir -p src/app
`}</Code>
            <p>A pasta <code>src/app</code> reúne a montagem que usa as rotas da feature.</p>
            <Code language="rust" path="src/main.rs">{`mod app;
mod features;
mod infra;

fn main() {
    println!("Hello, world!");
}
`}</Code>
            <p><code>mod app;</code> liga o novo módulo à raiz do projeto. A função <code>main</code> ainda é a mesma da aula anterior.</p>
            <Code language="rust" path="src/app/mod.rs">{`pub mod router;
`}</Code>
            <p>O <code>pub mod router;</code> permite a <code>main</code> acessar a montagem em <code>src/app/router.rs</code>.</p>
            <Subchapter id="src-app-router-rs" title={<code>src/app/router.rs</code>}>
              <Code language="rust" path="src/app/router.rs" checkpoint>{`use std::sync::Arc;

use axum::Router;

use crate::features::task::infra::{http::axum::routes, services::TaskServices};

pub fn router(services: Arc<TaskServices>) -> Router {
    Router::new().merge(routes::router()).with_state(services)
}
`}</Code>
              <p><code>merge</code> reúne as rotas da feature. <code>with_state(services)</code> fornece o estado que o handler recebe como <code>State</code>.</p>
            </Subchapter>
            <Subchapter id="src-main-rs" title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod app;
mod features;
mod infra;

use std::sync::Arc;

use crate::features::task::infra::services::TaskServices;

#[tokio::main]
async fn main() -> Result<(), String> {
    if std::env::args_os().nth(1).is_some() {
        return Err("argumentos extras não são aceitos. Execute com cargo run".to_string());
    }

    let database = infra::database::sqlite::connection::open_database("tasks.db").await?;

    let services = Arc::new(TaskServices::new(database));
    let router = app::router::router(services);

    let address = "127.0.0.1:3000";
    let listener = tokio::net::TcpListener::bind(address)
        .await
        .map_err(|error| {
            format!("não foi possível abrir a porta do servidor em {address}: {error}")
        })?;

    println!("API disponível em http://{address}");

    axum::serve(listener, router)
        .await
        .map_err(|error| format!("falha durante a execução do servidor: {error}"))?;

    Ok(())
}
`}</Code>
              <p>O <code>main</code> abre <code>tasks.db</code>, cria os serviços e chama o router. Depois, <code>TcpListener::bind</code> abre o endereço local <code>127.0.0.1:3000</code> e <code>axum::serve</code> executa o servidor.</p>
              <p>A checagem de argumentos vem antes de abrir o banco. Se abrir a porta ou executar o servidor falhar, <code>map_err</code> inclui a mensagem do erro original na <code>String</code> retornada.</p>
            </Subchapter>
            <Glossary terms={["router", "state", "arc", "tokio", "tcp_listener", "async"]} />
          </Chapter>
          <Chapter {...chapters.acrescenteERodeOsTestes}>
            <p>Com a rota montada, declare as dependências dos testes e prepare os arquivos que vão enviar requisições ao router e conferir as respostas.</p>
            <Subchapter id="cargo-toml" title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "tasks-api"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8.9"
serde = { version = "1", features = ["derive"] }
sqlx = { version = "0.9.1", default-features = false, features = ["runtime-tokio", "sqlite"] }
tokio = { version = "1", features = ["macros", "rt-multi-thread", "net"] }
uuid = { version = "1", features = ["v4"] }

[dev-dependencies]
serde_json = "1"
tower = { version = "0.5", features = ["util"] }
`}</Code>
              <p>Substitua o manifesto pelo arquivo completo acima. Em <code>[dev-dependencies]</code>, a feature <code>util</code> do Tower disponibiliza <code>ServiceExt::oneshot</code> para enviar uma requisição diretamente ao router. <code>serde_json</code> ajuda a montar o JSON da entrada e a conferir o corpo da resposta. O Cargo prepara essas dependências ao rodar <code>cargo test</code>.</p>
            </Subchapter>
            <p>Crie a pasta dos testes da aplicação.</p>
            <Code language="bash">{`mkdir -p src/app/tests
`}</Code>
            <Subchapter id="src-app-mod-rs" title={<code>src/app/mod.rs</code>}>
              <Code language="rust" path="src/app/mod.rs" checkpoint>{`pub mod router;

#[cfg(test)]
mod tests;
`}</Code>
              <p>O <code>#[cfg(test)]</code> carrega os testes do router só quando eles forem compilados.</p>
            </Subchapter>
            <Subchapter id="src-app-tests-mod-rs" title={<code>src/app/tests/mod.rs</code>}>
              <Code language="rust" path="src/app/tests/mod.rs" checkpoint>{`mod create_task;
mod create_task_errors;
mod support;
`}</Code>
              <p>Declare o módulo de apoio e os arquivos que vão testar os resultados de sucesso e de erro do <code>POST /tasks</code>.</p>
            </Subchapter>
            <Subchapter id="src-app-tests-support-rs" title={<code>src/app/tests/support.rs</code>}>
              <Code language="rust" path="src/app/tests/support.rs" checkpoint>{`use std::sync::Arc;

use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, StatusCode},
    response::Response,
};
use serde_json::{Value, json};
use sqlx::SqlitePool;
use tower::ServiceExt;

use crate::{
    features::task::infra::services::TaskServices,
    infra::database::sqlite::connection::open_database,
};

pub async fn test_app() -> (Router, SqlitePool) {
    let database = open_database(":memory:").await.unwrap();
    let app = crate::app::router::router(Arc::new(TaskServices::new(database.clone())));

    (app, database)
}

pub async fn request(
    app: &Router,
    method: &str,
    uri: &str,
    body: &str,
    content_type: &str,
) -> Response {
    app.clone()
        .oneshot(
            Request::builder()
                .method(method)
                .uri(uri)
                .header("content-type", content_type)
                .body(Body::from(body.to_owned()))
                .unwrap(),
        )
        .await
        .unwrap()
}

pub async fn text_body(response: Response) -> String {
    let bytes = to_bytes(response.into_body(), 1024 * 1024).await.unwrap();

    String::from_utf8(bytes.to_vec()).unwrap()
}

pub async fn task_count(database: &SqlitePool) -> i64 {
    sqlx::query_scalar("SELECT COUNT(*) FROM tasks")
        .fetch_one(database)
        .await
        .unwrap()
}

pub async fn json_body(response: Response) -> Value {
    assert_eq!(response.headers()["content-type"], "application/json");
    serde_json::from_str(&text_body(response).await).expect("a resposta deveria conter JSON válido")
}

pub async fn create_task(app: &Router, name: &str, description: Option<&str>) -> Value {
    let body = json!({"name": name, "description": description});
    let response = request(app, "POST", "/tasks", &body.to_string(), "application/json").await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}
`}</Code>
              <p>As funções de apoio montam o router com um banco isolado em memória, enviam requisições e leem as respostas. Assim, cada teste pode focar no cenário que quer verificar.</p>
            </Subchapter>
            <Glossary terms={["cargo_features", "cfg_test", "http_tests", "router", "memory_db", "sqlx", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testeCriacao}>
            <p>Com o router de teste e o banco em memória preparados, envie requisições válidas e confira o que foi gravado.</p>
            <Subchapter id="src-app-tests-create-task-rs" title={<code>src/app/tests/create_task.rs</code>}>
              <Code language="rust" path="src/app/tests/create_task.rs" checkpoint>{`use axum::http::StatusCode;
use serde_json::Value;

use crate::app::tests::support::{json_body, request, task_count, test_app};

#[tokio::test]
async fn creates_and_persists_task() {
    let (app, database) = test_app().await;

    let response = request(
        &app,
        "POST",
        "/tasks",
        r#"{"name":"  Estudar Rust  ","description":"  Ler sobre Rust  "}"#,
        "application/json",
    )
    .await;

    assert_eq!(response.status(), StatusCode::CREATED);
    assert_eq!(response.headers()["content-type"], "application/json");

    let body: Value = json_body(response).await;

    let id = body["id"].as_str().unwrap();

    uuid::Uuid::parse_str(id).unwrap();

    assert_eq!(body["name"], "Estudar Rust");
    assert_eq!(body["description"], "  Ler sobre Rust  ");

    let (name, description): (String, Option<String>) =
        sqlx::query_as("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(id)
            .fetch_one(&database)
            .await
            .unwrap();

    assert_eq!(name, "Estudar Rust");
    assert_eq!(description.as_deref(), Some("  Ler sobre Rust  "));
}

#[tokio::test]
async fn accepts_absent_description() {
    let (app, database) = test_app().await;

    let response = request(
        &app,
        "POST",
        "/tasks",
        r#"{"name":"Estudar"}"#,
        "application/json",
    )
    .await;

    assert_eq!(response.status(), StatusCode::CREATED);

    let body: Value = json_body(response).await;

    assert_eq!(body["description"], Value::Null);
    assert_eq!(task_count(&database).await, 1);
}

#[tokio::test]
async fn native_json_ignores_unknown_fields() {
    let (app, database) = test_app().await;
    let response = request(
        &app,
        "POST",
        "/tasks",
        r#"{"name":"Estudar","extra":true}"#,
        "application/json",
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let created = json_body(response).await;
    assert_eq!(created["name"], "Estudar");
    assert_eq!(created["description"], Value::Null);
    assert!(created.get("extra").is_none());
    assert_eq!(task_count(&database).await, 1);
}
`}</Code>
              <p>O primeiro teste confere o status <code>201</code>, o JSON e os dados no SQLite. Os outros comprovam que o Axum aceita uma descrição ausente e ignora campos desconhecidos neste DTO.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "http", "serde", "json_format", "sqlx", "memory_db", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testeErrosDeCriacao}>
            <p>Agora envie entradas inválidas e simule uma falha do banco para conferir como a rota responde.</p>
            <Subchapter id="src-app-tests-create-task-errors-rs" title={<code>src/app/tests/create_task_errors.rs</code>}>
              <Code language="rust" path="src/app/tests/create_task_errors.rs" checkpoint>{`use axum::http::StatusCode;
use serde_json::json;

use crate::app::tests::support::{request, task_count, test_app, text_body};

#[tokio::test]
async fn rejects_invalid_fields_without_saving() {
    let (app, database) = test_app().await;

    for body in [
        json!({"name":"   "}),
        json!({"name":"a".repeat(201)}),
        json!({
            "name":"Estudar",
            "description":"a".repeat(5001)
        }),
    ] {
        let response = request(
            &app,
            "POST",
            "/tasks",
            &body.to_string(),
            "application/json",
        )
        .await;

        assert_eq!(response.status(), StatusCode::BAD_REQUEST);
        assert!(!text_body(response).await.is_empty());
    }

    assert_eq!(task_count(&database).await, 0);
}

#[tokio::test]
async fn uses_native_json_rejections() {
    let (app, database) = test_app().await;

    for (body, content_type, status) in [
        (r#"{"name":"#, "application/json", StatusCode::BAD_REQUEST),
        (
            r#"{}"#,
            "application/json",
            StatusCode::UNPROCESSABLE_ENTITY,
        ),
        (
            r#"{"name":123}"#,
            "application/json",
            StatusCode::UNPROCESSABLE_ENTITY,
        ),
        (
            r#"{"name":"Estudar"}"#,
            "text/plain",
            StatusCode::UNSUPPORTED_MEDIA_TYPE,
        ),
    ] {
        let response = request(&app, "POST", "/tasks", body, content_type).await;

        assert_eq!(response.status(), status);
        assert!(
            response.headers()["content-type"]
                .to_str()
                .unwrap()
                .starts_with("text/plain")
        );
    }

    assert_eq!(task_count(&database).await, 0);
}

#[tokio::test]
async fn persistence_failure_returns_internal_server_error() {
    let (app, database) = test_app().await;

    sqlx::query("DROP TABLE tasks")
        .execute(&database)
        .await
        .unwrap();

    let response = request(
        &app,
        "POST",
        "/tasks",
        r#"{"name":"Estudar"}"#,
        "application/json",
    )
    .await;

    assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);

    assert_eq!(text_body(response).await, "não foi possível criar a tarefa");
}
`}</Code>
              <p>Os testes enviam nomes ou descrições inválidos, exercitam as rejeições do extrator JSON e removem a tabela do banco de teste para simular uma falha de persistência.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "http", "json_format", "extractors", "sqlx", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.rodeASuite}>
            <p>Com os cenários prontos, rode a suíte na raiz de <code>tasks-api</code> para conferir os testes desta rota e os das camadas anteriores.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resumo deve mostrar <strong>24 testes aprovados</strong>. Os testes usam bancos em memória. No exercício manual, <code>cargo run</code> cria <code>tasks.db</code> na pasta do projeto.</p>
            <Glossary terms={["cargo_commands", "tests", "memory_db"]} />
          </Chapter>
          <Chapter {...chapters.confiraSuaArvoreDeArquivos}>
            <p>Sua árvore de arquivos deve ficar assim.</p>
            <Code language="text">{`tasks-api/
├── Cargo.lock
├── Cargo.toml
├── src/
│   ├── app/
│   │   ├── mod.rs
│   │   ├── router.rs
│   │   └── tests/
│   │       ├── create_task.rs
│   │       ├── create_task_errors.rs
│   │       ├── mod.rs
│   │       └── support.rs
│   ├── features/
│   │   ├── mod.rs
│   │   └── task/
│   │       ├── app/
│   │       │   ├── interfaces/
│   │       │   │   ├── mod.rs
│   │       │   │   └── task_repository.rs
│   │       │   ├── mod.rs
│   │       │   └── usecases/
│   │       │       ├── create_task.rs
│   │       │       ├── mod.rs
│   │       │       └── tests/
│   │       │           ├── create_task.rs
│   │       │           ├── mod.rs
│   │       │           └── support.rs
│   │       ├── domain/
│   │       │   ├── mod.rs
│   │       │   ├── task.rs
│   │       │   └── tests.rs
│   │       ├── infra/
│   │       │   ├── http/
│   │       │   │   ├── axum/
│   │       │   │   │   ├── create_task.rs
│   │       │   │   │   ├── mod.rs
│   │       │   │   │   ├── routes.rs
│   │       │   │   │   └── task_response.rs
│   │       │   │   └── mod.rs
│   │       │   ├── mod.rs
│   │       │   ├── repositories/
│   │       │   │   ├── mod.rs
│   │       │   │   └── sqlite/
│   │       │   │       ├── mod.rs
│   │       │   │       ├── save_task.rs
│   │       │   │       ├── sqlite_task_repository.rs
│   │       │   │       └── tests/
│   │       │   │           ├── mod.rs
│   │       │   │           ├── saves.rs
│   │       │   │           └── support.rs
│   │       │   └── services.rs
│   │       └── mod.rs
│   ├── infra/
│   │   ├── database/
│   │   │   ├── mod.rs
│   │   │   └── sqlite/
│   │   │       ├── connection.rs
│   │   │       ├── mod.rs
│   │   │       └── schema.sql
│   │   └── mod.rs
│   └── main.rs
└── target/
`}</Code>
            <p>Se você já iniciou o servidor, a pasta <code>tasks-api</code> também pode conter <code>tasks.db</code> e arquivos auxiliares do banco.</p>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.experimenteComXh}>
            <p>Com a rota de criação testada, envie sua primeira requisição pelo terminal. Na pasta <code>tasks-api</code>, inicie a API com <code>cargo run</code>.</p>
            <Code language="bash">{`cargo run
`}</Code>
            <p>Deixe esse terminal aberto. Em outro terminal, envie a requisição com <code>xh</code>.</p>
            <Code language="bash">{`xh --print=hb POST http://127.0.0.1:3000/tasks "name=  Estudar Rust  " "description=Ler sobre ownership"
`}</Code>
            <p>O <code>xh</code> envia os pares <code>campo=valor</code> como JSON. As aspas mantêm os espaços no mesmo argumento. <code>--print=hb</code> mostra o status, os cabeçalhos e o corpo. Confira o <strong>201 Created</strong>, o nome sem espaços nas pontas e o <code>id</code> gerado. Guarde o ID para os próximos exercícios.</p>
            <p>Pare o servidor com Ctrl+C quando terminar.</p>
            <Glossary terms={["cargo_commands", "xh", "http", "json_format"]} />
          </Chapter>
          <Chapter {...chapters.review}>
            <p>Depois de experimentar o POST, retome a leitura do JSON, a montagem da rota e os tipos de resposta.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
