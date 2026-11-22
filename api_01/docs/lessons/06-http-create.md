# 06 — Expor POST /tasks com Axum puro

[Índice da trilha](../README.md)

Pré-requisito: [Montar os serviços da feature](05-services.md).

## Objetivo

- Extrair JSON e compartilhar serviços com State
- Separar request, entidade e response
- Testar rejeições nativas e persistência pelo HTTP

## Construção

A primeira borda HTTP aparece depois de domínio, aplicação e persistência estarem testados. Vamos expor somente `POST /tasks`.

```bash
cargo add axum@0.8.9
cargo add serde@1 --features derive
cargo rm tokio --dev
cargo add tokio@1 --features macros,rt-multi-thread,net
cargo add tower@0.5 --dev --features util
cargo add serde_json@1 --dev
mkdir -p src/features/task/infra/http
mkdir -p src/app/tests
```

Tokio passa a ser dependência de produção para executar o servidor. Tower permite testar o router com `oneshot`, sem abrir porta. `serde_json` ajuda nas asserções dos testes.

`CreateTaskRequest` recebe o JSON. `Task` é a entidade do domínio. `TaskResponse` representa o JSON de saída. Serde fica na infraestrutura HTTP. A conversão `From<Task> for TaskResponse` permite usar `task.into()`; o retorno do handler determina o destino.

Usamos `State<Arc<TaskServices>>` diretamente, pois existe uma única feature. O Arc compartilha os mesmos serviços entre requisições; não precisa clonar os próprios casos de uso. `Router<Arc<TaskServices>>` ainda precisa receber esse estado, fornecido por `with_state` na composição.

`Json` é o extractor nativo e fica por último nos argumentos, pois consome o corpo. Erros de sintaxe e de formato são rejeitados pelo próprio Axum. Não criamos ApiJson, IntoCommand, ApiError, normalizador de erros ou schema OpenAPI.

O handler valida os dados para classificar entradas inválidas como 400. O construtor do domínio valida novamente ao executar o caso de uso. Essa repetição é deliberada: erros em strings não permitem distinguir categorias por tipo. Depois da validação HTTP, uma falha de execução vira 500 com mensagem genérica.

A estrutura de `app` já é apresentada no formato final com `mod.rs`, `router.rs` e `tests/mod.rs`. A chamada usa `app::router::router(...)`. Os seis testes novos verificam criação/persistência, descrição ausente, campos inválidos, rejeições nativas, campos desconhecidos ignorados e falha do banco.

Os helpers HTTP compartilham a montagem da requisição e a leitura de JSON, sem adicionar extratores customizados à aplicação. Um cenário confirma que campos desconhecidos são ignorados pelo Json/Serde nativo deste DTO.

## Arquivos deste checkpoint

Todos os caminhos são relativos à raiz da API 01. Substitua cada arquivo pelo bloco completo; arquivos não listados permanecem como na aula anterior.

### [Cargo.toml](../../Cargo.toml)

<!-- file: Cargo.toml -->
```toml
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

### [src/app/mod.rs](../../src/app/mod.rs)

<!-- file: src/app/mod.rs -->
```rust
pub mod router;

#[cfg(test)]
mod tests;
```

### [src/app/router.rs](../../src/app/router.rs)

<!-- file: src/app/router.rs -->
```rust
use std::sync::Arc;

use axum::Router;

use crate::features::task::infra::{http::routes, services::TaskServices};

pub fn router(services: Arc<TaskServices>) -> Router {
    Router::new().merge(routes::router()).with_state(services)
}
```

### [src/app/tests/create_task.rs](../../src/app/tests/create_task.rs)

<!-- file: src/app/tests/create_task.rs -->
```rust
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

### [src/app/tests/mod.rs](../../src/app/tests/mod.rs)

<!-- file: src/app/tests/mod.rs -->
```rust
mod create_task;
mod support;
```

### [src/app/tests/support.rs](../../src/app/tests/support.rs)

<!-- file: src/app/tests/support.rs -->
```rust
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

### [src/features/task/infra/http/create_task.rs](../../src/features/task/infra/http/create_task.rs)

<!-- file: src/features/task/infra/http/create_task.rs -->
```rust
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

### [src/features/task/infra/http/mod.rs](../../src/features/task/infra/http/mod.rs)

<!-- file: src/features/task/infra/http/mod.rs -->
```rust
pub mod create_task;
pub mod routes;
pub mod task_response;
```

### [src/features/task/infra/http/routes.rs](../../src/features/task/infra/http/routes.rs)

<!-- file: src/features/task/infra/http/routes.rs -->
```rust
use crate::features::task::infra::{http::create_task::create_task, services::TaskServices};

use axum::{Router, routing::post};
use std::sync::Arc;
pub fn router() -> Router<Arc<TaskServices>> {
    Router::new().route("/tasks", post(create_task))
}
```

### [src/features/task/infra/http/task_response.rs](../../src/features/task/infra/http/task_response.rs)

<!-- file: src/features/task/infra/http/task_response.rs -->
```rust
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

### [src/features/task/infra/mod.rs](../../src/features/task/infra/mod.rs)

<!-- file: src/features/task/infra/mod.rs -->
```rust
pub mod http;
pub mod services;
pub mod turso;
```

### [src/main.rs](../../src/main.rs)

O `main` rejeita argumentos extras antes de abrir o banco. Execute com
`cargo run`, sem argumentos após `--`. Se abrir a porta ou executar o servidor
falhar, `map_err` inclui a mensagem original do erro na `String` retornada.

<!-- file: src/main.rs -->
```rust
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

## Verificar antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **24 testes passando**. Uma execução com zero testes não comprova esta etapa. Confira as declarações de módulos e os blocos `#[cfg(test)]`.

Próxima aula: [Consultar tarefas com GET /tasks](07-list.md).
