---
title: "Consultar tarefas com GET /tasks"
description: "Agora o cliente pode consultar as tarefas salvas com `GET /tasks`. A resposta vai ser uma lista em JSON."
number: 8
total: 11
canonical: "/api-01/list"
objectives:
  - "Pedir ao repositório a lista de tarefas"
  - "Ler os registros do Turso em ordem e reconstruir as tarefas"
  - "Devolver uma lista JSON pela rota GET /tasks"
---

Agora o cliente pode consultar as tarefas salvas com `GET /tasks`. A resposta vai ser uma lista em JSON.

Todos os caminhos e comandos abaixo partem de `api_01`. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.

## 1. Escreva a operação na aplicação {#1-escreva-a-operacao-na-aplicacao}
### `src/features/task/app/usecases/mod.rs` {#src-features-task-app-usecases-mod-rs}
```rust title="src/features/task/app/usecases/mod.rs"
pub mod create_task;
pub mod list_tasks;

#[cfg(test)]
mod test_repository;
```
Acrescente `list_tasks` aos casos de uso. A declaração que carrega o repositório em memória continua disponível para os testes.
### `src/features/task/app/interfaces/task_repository.rs` {#src-features-task-app-interfaces-task-repository-rs}
```rust title="src/features/task/app/interfaces/task_repository.rs"
use crate::features::task::domain::task::Task;

pub trait TaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String>;
    async fn find_all(&self) -> Result<Vec<Task>, String>;
}
```
A assinatura nova é `find_all`. Se a consulta der certo, ela devolve um `Vec<Task>`. Quando o banco está vazio, o vetor vem vazio.
```rust title="src/features/task/app/usecases/list_tasks.rs"
use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};

pub struct ListTasks<R> {
    repository: R,
}

impl<R: TaskRepository> ListTasks<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self) -> Result<Vec<Task>, String> {
        self.repository.find_all().await
    }
}
```
`ListTasks` usa o mesmo padrão de `CreateTask`. O construtor recebe o repositório e `execute` delega a consulta para `find_all`.

## 2. Implemente a operação no banco {#2-implemente-a-operacao-no-banco}
### `src/features/task/infra/turso/mod.rs` {#src-features-task-infra-turso-mod-rs}
```rust title="src/features/task/infra/turso/mod.rs"
mod find_tasks;
mod save_task;
mod task_row;
pub mod turso_task_repository;

#[cfg(test)]
mod tests;
```
`mod find_tasks;` declara o novo arquivo da operação. A declaração da suíte Turso permanece no mesmo módulo.
### `src/features/task/infra/turso/task_row.rs` {#src-features-task-infra-turso-task-row-rs}
```rust title="src/features/task/infra/turso/task_row.rs"
use crate::features::task::domain::task::Task;

#[derive(Debug, toasty::Model)]
#[table = "tasks"]
pub struct TaskRow {
    #[key]
    id: String,
    name: String,
    description: Option<String>,
}

impl TaskRow {
    pub(super) fn into_task(self) -> Result<Task, String> {
        Task::new(self.id, self.name, self.description)
    }
}
```
`into_task` lê os campos privados de `TaskRow` dentro do próprio módulo e reconstrói a entidade. Ele passa por `Task::new` para conferir as regras do domínio também na leitura.
### `src/features/task/infra/turso/find_tasks.rs` {#src-features-task-infra-turso-find-tasks-rs}
```rust title="src/features/task/infra/turso/find_tasks.rs"
use toasty::Db;

use crate::features::task::domain::task::Task;

use super::task_row::TaskRow;

pub(super) async fn find_tasks(database: &Db) -> Result<Vec<Task>, String> {
    let mut database = database.clone();
    let fields = TaskRow::fields();
    let rows = TaskRow::all()
        .order_by((fields.name().asc(), fields.id().asc()))
        .exec(&mut database)
        .await
        .map_err(|_| "não foi possível consultar as tarefas".to_string())?;

    rows.into_iter().map(TaskRow::into_task).collect()
}
```
A consulta ordena primeiro por nome e depois por ID. O ID resolve os empates entre tarefas com o mesmo nome.
O `map` aplica `TaskRow::into_task` a cada linha. Como essa função devolve um `Result`, `collect` reúne as tarefas quando todas deram certo ou devolve o erro da primeira linha inválida.
::: glossary
- {glossary map}
- {glossary result}
:::
### `src/features/task/infra/turso/turso_task_repository.rs` {#src-features-task-infra-turso-turso-task-repository-rs}
```rust title="src/features/task/infra/turso/turso_task_repository.rs"
use crate::features::task::{
    app::interfaces::task_repository::TaskRepository,
    domain::task::Task,
    infra::turso::{find_tasks::find_tasks, save_task::save_task},
};

use toasty::Db;

#[derive(Clone)]
pub struct TursoTaskRepository {
    database: Db,
}
impl TursoTaskRepository {
    pub fn new(database: Db) -> Self {
        Self { database }
    }
}
impl TaskRepository for TursoTaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String> {
        save_task(&self.database, task).await
    }

    async fn find_all(&self) -> Result<Vec<Task>, String> {
        find_tasks(&self.database).await
    }
}
```
`find_all` chama a função de consulta. O `derive(Clone)` permite copiar o repositório, pois seu único campo é um `Db` clonável. Os clones acessam o mesmo banco.
::: glossary
- {glossary clone}
:::

## 3. Conecte o serviço e exponha a rota {#3-conecte-o-servico-e-exponha-a-rota}
### `src/features/task/infra/http/mod.rs` {#src-features-task-infra-http-mod-rs}
```rust title="src/features/task/infra/http/mod.rs"
pub mod create_task;
pub mod list_tasks;
pub mod routes;
pub mod task_response;
```
Declare `list_tasks` antes de escrever o novo handler.
```rust title="src/features/task/infra/services.rs"
use toasty::Db;

use crate::features::task::{
    app::usecases::{create_task::CreateTask, list_tasks::ListTasks},
    infra::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
    pub list: ListTasks<TursoTaskRepository>,
}
impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository.clone()),
            list: ListTasks::new(repository),
        }
    }
}
```
`TaskServices` passa a ter `create` e `list`. Como os construtores recebem o repositório por valor, um fica com o clone e o outro recebe o valor original.
### `src/features/task/infra/http/list_tasks.rs` {#src-features-task-infra-http-list-tasks-rs}
```rust title="src/features/task/infra/http/list_tasks.rs"
use std::sync::Arc;

use axum::{Json, extract::State, http::StatusCode};

use crate::features::task::infra::{http::task_response::TaskResponse, services::TaskServices};

pub async fn list_tasks(
    State(services): State<Arc<TaskServices>>,
) -> Result<Json<Vec<TaskResponse>>, (StatusCode, String)> {
    let tasks = services.list.execute().await.map_err(|_| {
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            "não foi possível listar as tarefas".to_string(),
        )
    })?;

    let mut response = Vec::new();

    for task in tasks {
        response.push(TaskResponse::from(task));
    }

    Ok(Json(response))
}
```
Depois de chamar `services.list.execute()`, o handler percorre o vetor e transforma cada tarefa em `TaskResponse`. O retorno `Json(response)` vira um array JSON, inclusive `[]` para uma lista vazia.
::: glossary
- {glossary json}
:::
### `src/features/task/infra/http/routes.rs` {#src-features-task-infra-http-routes-rs}
```rust title="src/features/task/infra/http/routes.rs"
use crate::features::task::infra::{
    http::{create_task::create_task, list_tasks::list_tasks},
    services::TaskServices,
};

use axum::{Router, routing::post};
use std::sync::Arc;
pub fn router() -> Router<Arc<TaskServices>> {
    Router::new().route("/tasks", post(create_task).get(list_tasks))
}
```
`post(create_task).get(list_tasks)` reúne os dois métodos na mesma rota. O Axum escolhe o handler pelo método da requisição.

## 4. Acrescente e rode os testes {#4-acrescente-e-rode-os-testes}
### `src/features/task/app/usecases/test_repository.rs` {#src-features-task-app-usecases-test-repository-rs}
```rust title="src/features/task/app/usecases/test_repository.rs"
use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};
use std::sync::Mutex;
#[derive(Default)]
pub struct InMemoryTaskRepository {
    pub(super) tasks: Mutex<Vec<Task>>,
    pub(super) fail_on_save: bool,
    pub(super) fail_on_find: bool,
}

impl TaskRepository for InMemoryTaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String> {
        if self.fail_on_save {
            return Err("falha simulada ao salvar a tarefa".to_string());
        }

        let mut tasks = self.tasks.lock().unwrap();

        tasks.push(task.clone());

        Ok(())
    }

    async fn find_all(&self) -> Result<Vec<Task>, String> {
        if self.fail_on_find {
            return Err("falha simulada ao listar tarefas".to_string());
        }

        let mut tasks = self.tasks.lock().unwrap().clone();

        tasks.sort_by_key(|task| (task.name.clone(), task.id.clone()));

        Ok(tasks)
    }
}
```
O repositório em memória agora também devolve as tarefas guardadas. Ele pode simular uma falha de leitura para os testes.
### `src/features/task/app/usecases/list_tasks.rs` {#src-features-task-app-usecases-list-tasks-rs}
```rust title="src/features/task/app/usecases/list_tasks.rs"
use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};

pub struct ListTasks<R> {
    repository: R,
}

impl<R: TaskRepository> ListTasks<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self) -> Result<Vec<Task>, String> {
        self.repository.find_all().await
    }
}

#[cfg(test)]
mod tests {
    use super::super::test_repository::InMemoryTaskRepository;
    use super::*;

    #[tokio::test]
    async fn returns_empty_when_no_tasks_exist() {
        let usecase = ListTasks::new(InMemoryTaskRepository::default());

        assert!(usecase.execute().await.unwrap().is_empty());
    }

    #[tokio::test]
    async fn returns_saved_tasks() {
        let repository = InMemoryTaskRepository::default();

        let first = Task::new("2".to_string(), "Revisar".to_string(), None).unwrap();

        let second = Task::new(
            "1".to_string(),
            "Estudar".to_string(),
            Some("Ler".to_string()),
        )
        .unwrap();

        repository.save(&first).await.unwrap();
        repository.save(&second).await.unwrap();

        let tasks = ListTasks::new(repository).execute().await.unwrap();

        assert_eq!(tasks.len(), 2);

        assert_eq!(tasks[0].id, "1");
        assert_eq!(tasks[0].name, "Estudar");
        assert_eq!(tasks[0].description, Some("Ler".to_string()));

        assert_eq!(tasks[1].id, "2");
        assert_eq!(tasks[1].description, None);
    }

    #[tokio::test]
    async fn returns_repository_failure() {
        let repository = InMemoryTaskRepository {
            fail_on_find: true,
            ..Default::default()
        };

        let result = ListTasks::new(repository).execute().await;

        assert_eq!(result.unwrap_err(), "falha simulada ao listar tarefas");
    }
}
```
**Aplicação · 3 testes novos.** Os cenários verificam a lista vazia, o retorno das tarefas salvas e a propagação de uma falha de leitura.
### `src/features/task/infra/turso/tests/mod.rs` {#src-features-task-infra-turso-tests-mod-rs}
```rust title="src/features/task/infra/turso/tests/mod.rs"
mod queries;
mod saves;
mod support;
```
Acrescente o arquivo da operação à suíte do adaptador.
### `src/features/task/infra/turso/tests/queries.rs` {#src-features-task-infra-turso-tests-queries-rs}
```rust title="src/features/task/infra/turso/tests/queries.rs"
use crate::features::task::{
    app::interfaces::task_repository::TaskRepository, domain::task::Task,
    infra::turso::turso_task_repository::TursoTaskRepository,
};

use super::support::test_database;
#[tokio::test]
async fn returns_empty_when_no_tasks_exist() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    assert!(repository.find_all().await.unwrap().is_empty());
}

#[tokio::test]
async fn lists_tasks_in_name_and_id_order() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    for (id, name, description) in [
        ("3", "Revisar", None),
        ("2", "Estudar", Some("  Ler  ")),
        ("1", "Estudar", Some("")),
    ] {
        let description = description.map(|text| text.to_string());

        let task = Task::new(id.to_string(), name.to_string(), description).unwrap();

        repository.save(&task).await.unwrap();
    }

    let tasks = repository.find_all().await.unwrap();

    assert_eq!(tasks.len(), 3);

    assert_eq!(tasks[0].id, "1");
    assert_eq!(tasks[0].description, Some(String::new()));

    assert_eq!(tasks[1].id, "2");
    assert_eq!(tasks[1].description, Some("  Ler  ".to_string()));

    assert_eq!(tasks[2].id, "3");
    assert_eq!(tasks[2].description, None);
}

#[tokio::test]
async fn returns_query_failure() {
    let mut database = test_database().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database)
        .await
        .unwrap();

    let repository = TursoTaskRepository::new(database);

    assert_eq!(
        repository.find_all().await.unwrap_err(),
        "não foi possível consultar as tarefas"
    );
}

#[tokio::test]
async fn rejects_invalid_fields_stored_in_database() {
    let mut database = test_database().await;
    let repository = TursoTaskRepository::new(database.clone());
    let task = Task::new("1".to_string(), "Estudar".to_string(), None).unwrap();
    repository.save(&task).await.unwrap();
    for (name, description, expected_error) in [
        ("   ", None, "o nome da tarefa não pode ser vazio"),
        (
            "Estudar",
            Some("a".repeat(5_001)),
            "a descrição não pode exceder 5000 caracteres",
        ),
    ] {
        toasty::sql::statement("UPDATE tasks SET name = ?1, description = ?2 WHERE id = ?3")
            .bind(name)
            .bind_typed(description, toasty::schema::db::Type::Text)
            .bind(task.id.as_str())
            .exec(&mut database)
            .await
            .unwrap();
        assert_eq!(repository.find_all().await.unwrap_err(), expected_error);
    }
}
```
**Turso · 4 testes novos.** A consulta é exercitada com banco vazio, registros fora de ordem, falha na leitura e dados armazenados que violam as regras do domínio.
### `src/features/task/infra/services.rs` {#src-features-task-infra-services-rs}
```rust title="src/features/task/infra/services.rs"
use toasty::Db;

use crate::features::task::{
    app::usecases::{create_task::CreateTask, list_tasks::ListTasks},
    infra::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
    pub list: ListTasks<TursoTaskRepository>,
}
impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository.clone()),
            list: ListTasks::new(repository),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::infra::turso::database::open_database;

    #[tokio::test]
    async fn creates_and_persists_task_through_services() {
        let database = open_database(":memory:")
            .await
            .expect("o banco deveria abrir");

        let services = TaskServices::new(database.clone());

        let task = services
            .create
            .execute(
                "  Estudar Rust  ".to_string(),
                Some("Ler sobre ownership".to_string()),
            )
            .await
            .expect("a tarefa deveria ser criada");

        assert_eq!(task.name, "Estudar Rust");

        let mut database = database;
        let rows = toasty::sql::query("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(task.id.as_str())
            .exec(&mut database)
            .await
            .expect("a consulta deveria funcionar");

        assert_eq!(rows.len(), 1);
        let fields = rows[0].as_record_unwrap();
        assert_eq!(fields[0], toasty::stmt::Value::from(task.name));
        assert_eq!(fields[1], toasty::stmt::Value::from(task.description));
    }
}
```
Esta é a versão completa dos serviços. O teste de integração da criação permanece no final do arquivo.
### `src/app/tests/mod.rs` {#src-app-tests-mod-rs}
```rust title="src/app/tests/mod.rs"
mod create_task;
mod list_tasks;
mod support;
```
Acrescente os cenários da nova rota aos testes do router.
### `src/app/tests/list_tasks.rs` {#src-app-tests-list-tasks-rs}
```rust title="src/app/tests/list_tasks.rs"
use axum::http::StatusCode;
use serde_json::{Value, json};

use super::support::{create_task, json_body, request, task_count, test_app, text_body};

#[tokio::test]
async fn lists_empty_collection() {
    let (app, _) = test_app().await;

    let response = request(&app, "GET", "/tasks", "", "application/json").await;

    assert_eq!(response.status(), StatusCode::OK);

    let body: Value = json_body(response).await;

    assert_eq!(body, json!([]));
}

#[tokio::test]
async fn lists_created_tasks() {
    let (app, database) = test_app().await;
    let mut created = Vec::new();

    for name in ["Revisar", "Estudar"] {
        let body = create_task(&app, name, None).await;

        created.push(body);
    }

    let response = request(&app, "GET", "/tasks", "", "application/json").await;

    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(response.headers()["content-type"], "application/json");

    let body: Value = json_body(response).await;

    assert_eq!(body, json!([created[1], created[0]]));
    assert_eq!(task_count(&database).await, 2);
}

#[tokio::test]
async fn listing_failure_returns_internal_server_error() {
    let (app, database) = test_app().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database.clone())
        .await
        .unwrap();

    let response = request(&app, "GET", "/tasks", "", "application/json").await;

    assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);

    assert_eq!(
        text_body(response).await,
        "não foi possível listar as tarefas"
    );
}
```
**HTTP · 3 testes novos.** O router deve devolver um array vazio, listar as tarefas criadas e responder 500 quando a leitura falhar.
```bash title="Terminal"
cargo test
```
O resumo deve mostrar **34 testes aprovados**. A rota de criação continua coberta pela mesma suíte.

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
    │   │       ├── list_tasks.rs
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
    │   │       │       ├── list_tasks.rs
    │   │       │       ├── mod.rs
    │   │       │       └── test_repository.rs
    │   │       ├── domain/
    │   │       │   ├── mod.rs
    │   │       │   └── task.rs
    │   │       ├── infra/
    │   │       │   ├── http/
    │   │       │   │   ├── create_task.rs
    │   │       │   │   ├── list_tasks.rs
    │   │       │   │   ├── mod.rs
    │   │       │   │   ├── routes.rs
    │   │       │   │   └── task_response.rs
    │   │       │   ├── mod.rs
    │   │       │   ├── services.rs
    │   │       │   └── turso/
    │   │       │       ├── find_tasks.rs
    │   │       │       ├── mod.rs
    │   │       │       ├── save_task.rs
    │   │       │       ├── task_row.rs
    │   │       │       ├── tests/
    │   │       │       │   ├── mod.rs
    │   │       │       │   ├── queries.rs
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
