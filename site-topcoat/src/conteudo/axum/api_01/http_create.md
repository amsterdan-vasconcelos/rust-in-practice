---
title: "Expor POST /tasks com Axum puro"
description: "Chegamos à primeira rota. Com `POST /tasks`, o cliente envia o nome e a descrição em JSON e recebe a tarefa criada."
number: 7
total: 11
canonical: "/api-01/http-create"
objectives:
  - "Ler JSON com os extratores nativos do Axum"
  - "Entregar os serviços às rotas com State e Arc"
  - "Montar a rota de criação e conferir sua resposta"
---

Chegamos à primeira rota. Com `POST /tasks`, o cliente envia o nome e a descrição em JSON e recebe a tarefa criada.

Todos os caminhos e comandos abaixo partem de `api_01`. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.

::: glossary
- {glossary json_format}
:::

## 1. Prepare as dependências do servidor {#1-prepare-as-dependencias-do-servidor}
```bash title="Terminal"
cargo add axum@0.8.9
cargo add serde@1 --features derive
cargo rm tokio --dev
cargo add tokio@1 --features macros,rt-multi-thread,net
mkdir -p src/features/task/infra/http src/app
```
Axum vai receber as requisições e Serde vai converter os dados JSON. O Tokio passa a ser uma dependência da aplicação porque agora o programa precisa de um runtime para escutar conexões.

## 2. Declare os módulos HTTP {#2-declare-os-modulos-http}
```rust title="src/main.rs"
mod app;
mod features;
mod infra;

fn main() {
    println!("Hello, world!");
}
```
`mod app;` liga o novo módulo à raiz do projeto. A função `main` ainda é a mesma da aula anterior.
```rust title="src/app/mod.rs"
pub mod router;
```
O módulo `app` declara a montagem do router.
### `src/features/task/infra/mod.rs` {#src-features-task-infra-mod-rs}
```rust title="src/features/task/infra/mod.rs"
pub mod http;
pub mod services;
pub mod turso;
```
A infraestrutura da feature passa a expor `http` ao lado de `services` e `turso`.
### `src/features/task/infra/http/mod.rs` {#src-features-task-infra-http-mod-rs}
```rust title="src/features/task/infra/http/mod.rs"
pub mod create_task;
pub mod routes;
pub mod task_response;
```
Cada linha declara um dos arquivos HTTP que vamos criar a seguir.

## 3. Escreva o handler e monte o servidor {#3-escreva-o-handler-e-monte-o-servidor}
### `src/features/task/infra/http/task_response.rs` {#src-features-task-infra-http-task-response-rs}
```rust title="src/features/task/infra/http/task_response.rs"
use serde::Serialize;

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
```
`#[derive(Serialize)]` permite produzir JSON a partir da resposta. `From<Task> for TaskResponse` define como os campos vão da entidade para a resposta. Por isso, no handler, podemos escrever `task.into()` quando o tipo esperado é `TaskResponse`.
::: glossary
- {glossary from_into}
:::
### `src/features/task/infra/http/create_task.rs` {#src-features-task-infra-http-create-task-rs}
```rust title="src/features/task/infra/http/create_task.rs"
use std::sync::Arc;

use axum::{Json, extract::State, http::StatusCode};
use serde::Deserialize;

use crate::features::task::{
    domain::task::{validate_description, validate_name},
    infra::{http::task_response::TaskResponse, services::TaskServices},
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
```
`CreateTaskRequest` representa a entrada. `#[derive(Deserialize)]` permite preencher seus campos a partir do JSON enviado pelo cliente. O Axum chama o handler com os serviços em `State` e a entrada em `Json`. O argumento `Json` fica por último porque lê o corpo da requisição.
O `Arc<TaskServices>` dá às requisições acesso aos mesmos serviços. O handler transforma falhas de validação em status 400. Depois da validação, chama o caso de uso. Se a execução falhar, responde 500. Quando a gravação dá certo, devolve a tarefa em JSON com status 201.
::: glossary
- {glossary state}
- {glossary json}
- {glossary arc}
:::
### `src/features/task/infra/http/routes.rs` {#src-features-task-infra-http-routes-rs}
```rust title="src/features/task/infra/http/routes.rs"
use crate::features::task::infra::{http::create_task::create_task, services::TaskServices};

use axum::{Router, routing::post};
use std::sync::Arc;
pub fn router() -> Router<Arc<TaskServices>> {
    Router::new().route("/tasks", post(create_task))
}
```
`post(create_task)` diz ao Axum qual handler atende a `POST /tasks`. O tipo `Router<Arc<TaskServices>>` ainda pede que o estado seja fornecido.
### `src/app/router.rs` {#src-app-router-rs}
```rust title="src/app/router.rs"
use std::sync::Arc;

use axum::Router;

use crate::features::task::infra::{http::routes, services::TaskServices};

pub fn router(services: Arc<TaskServices>) -> Router {
    Router::new().merge(routes::router()).with_state(services)
}
```
`merge` reúne as rotas da feature. `with_state(services)` fornece o estado que o handler recebe como `State`.
::: glossary
- {glossary state}
:::
### `src/main.rs` {#src-main-rs}
```rust title="src/main.rs"
mod app;
mod features;
mod infra;

use std::sync::Arc;

use crate::features::task::infra::services::TaskServices;

#[tokio::main]
async fn main() -> Result<(), String> {
    if std::env::args_os().nth(1).is_some() {
        return Err("argumentos extras não são aceitos. Execute com cargo run".to_string());
    }

    let database = infra::turso::database::open_database("tasks.db").await?;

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
```
O `main` abre `tasks.db`, cria os serviços e chama o router. Depois, `TcpListener::bind` abre o endereço local `127.0.0.1:3000` e `axum::serve` executa o servidor.
A checagem de argumentos vem antes de abrir o banco. Se abrir a porta ou executar o servidor falhar, `map_err` inclui a mensagem do erro original na `String` retornada.
::: glossary
- {glossary map_err}
- {glossary question_mark}
:::

## 4. Acrescente e rode os testes {#4-acrescente-e-rode-os-testes}
```bash title="Terminal"
cargo add tower@0.5 --dev --features util
cargo add serde_json@1 --dev
mkdir -p src/app/tests
```
`tower` fornece `oneshot` para chamar o router diretamente nos testes. `serde_json` ajuda a preparar o JSON e a conferir o corpo das respostas.
### `Cargo.toml` {#cargo-toml}
```toml title="Cargo.toml"
[package]
name = "tasks-api-01"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8.9"
serde = { version = "1", features = ["derive"] }
tokio = { version = "1", features = ["macros", "rt-multi-thread", "net"] }
toasty = { git = "https://github.com/tokio-rs/toasty.git", rev = "674e77a4547a353aee67f8635dd2f3f496d267c5", default-features = false, features = ["turso"] }
uuid = { version = "1", features = ["v4"] }

[dev-dependencies]
serde_json = "1"
tower = { version = "0.5", features = ["util"] }
```
Confira que o Tokio está nas dependências do servidor e que Tower e `serde_json` entraram nas dependências de desenvolvimento.
### `src/app/mod.rs` {#src-app-mod-rs}
```rust title="src/app/mod.rs"
pub mod router;

#[cfg(test)]
mod tests;
```
O `#[cfg(test)]` carrega os testes do router só quando eles forem compilados.
::: glossary
- {glossary cfg_test}
:::
### `src/app/tests/mod.rs` {#src-app-tests-mod-rs}
```rust title="src/app/tests/mod.rs"
mod create_task;
mod support;
```
Declare os cenários de criação e o módulo de apoio.
### `src/app/tests/support.rs` {#src-app-tests-support-rs}
```rust title="src/app/tests/support.rs"
use std::sync::Arc;

use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, StatusCode},
    response::Response,
};
use serde_json::{Value, json};
use tower::ServiceExt;

use crate::{features::task::infra::services::TaskServices, infra::turso::database::open_database};

pub(super) async fn test_app() -> (Router, toasty::Db) {
    let database = open_database(":memory:").await.unwrap();
    let app = crate::app::router::router(Arc::new(TaskServices::new(database.clone())));

    (app, database)
}

pub(super) async fn request(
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

pub(super) async fn text_body(response: Response) -> String {
    let bytes = to_bytes(response.into_body(), 1024 * 1024).await.unwrap();

    String::from_utf8(bytes.to_vec()).unwrap()
}

pub(super) async fn task_count(database: &toasty::Db) -> i64 {
    let mut database = database.clone();
    let rows = toasty::sql::query("SELECT COUNT(*) FROM tasks")
        .exec(&mut database)
        .await
        .unwrap();

    let toasty::stmt::Value::I64(count) = rows[0].as_record_unwrap()[0] else {
        panic!("a contagem deveria ser um inteiro");
    };
    count
}

pub(super) async fn json_body(response: Response) -> Value {
    assert_eq!(response.headers()["content-type"], "application/json");
    serde_json::from_str(&text_body(response).await).expect("a resposta deveria conter JSON válido")
}

pub(super) async fn create_task(app: &Router, name: &str, description: Option<&str>) -> Value {
    let body = json!({"name": name, "description": description});
    let response = request(app, "POST", "/tasks", &body.to_string(), "application/json").await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}
```
As funções de apoio montam o router com um banco isolado em memória, enviam requisições e leem as respostas. Assim, cada teste pode focar no cenário que quer verificar.
### `src/app/tests/create_task.rs` {#src-app-tests-create-task-rs}
```rust title="src/app/tests/create_task.rs"
use axum::http::StatusCode;
use serde_json::{Value, json};

use super::support::{json_body, request, task_count, test_app, text_body};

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

    let rows = toasty::sql::query("SELECT name, description FROM tasks WHERE id = ?1")
        .bind(id)
        .exec(&mut database.clone())
        .await
        .unwrap();

    let row = rows[0].as_record_unwrap();

    assert_eq!(row[0].as_str().unwrap(), "Estudar Rust");
    assert_eq!(row[1].as_str().unwrap(), "  Ler sobre Rust  ");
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

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database.clone())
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
```
Os seis testes conferem o JSON de saída e os dados salvos, a descrição opcional, as entradas inválidas, as rejeições nativas do Axum, os campos extras e a falha no banco.
```bash title="Terminal"
cargo test
```
O resumo deve mostrar **24 testes aprovados**. Para experimentar a rota em um servidor local, você pode iniciar a API com `cargo run`. Essa execução cria `tasks.db` na pasta do projeto.

## 5. Confira sua árvore de arquivos {#5-confira-sua-arvore-de-arquivos}
Sua árvore de arquivos deve ficar assim.
```text title="Exemplo"
learn-apis-axum/
└── api_01/
    ├── Cargo.lock
    ├── Cargo.toml
    ├── src/
    │   ├── app/
    │   │   ├── mod.rs
    │   │   ├── router.rs
    │   │   └── tests/
    │   │       ├── create_task.rs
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
    │   │       │       └── test_repository.rs
    │   │       ├── domain/
    │   │       │   ├── mod.rs
    │   │       │   └── task.rs
    │   │       ├── infra/
    │   │       │   ├── http/
    │   │       │   │   ├── create_task.rs
    │   │       │   │   ├── mod.rs
    │   │       │   │   ├── routes.rs
    │   │       │   │   └── task_response.rs
    │   │       │   ├── mod.rs
    │   │       │   ├── services.rs
    │   │       │   └── turso/
    │   │       │       ├── mod.rs
    │   │       │       ├── save_task.rs
    │   │       │       ├── task_row.rs
    │   │       │       ├── tests/
    │   │       │       │   ├── mod.rs
    │   │       │       │   ├── saves.rs
    │   │       │       │   └── support.rs
    │   │       │       └── turso_task_repository.rs
    │   │       └── mod.rs
    │   ├── infra/
    │   │   ├── mod.rs
    │   │   └── turso/
    │   │       ├── database.rs
    │   │       ├── mod.rs
    │   │       └── schema.sql
    │   └── main.rs
    └── target/
```
Se você já iniciou o servidor, a pasta `api_01` também pode conter `tasks.db` e arquivos auxiliares do banco.
