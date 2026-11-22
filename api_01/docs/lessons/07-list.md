# 07 — Consultar tarefas com GET /tasks

[Índice da trilha](../README.md)

Pré-requisito: [Expor POST /tasks com Axum puro](06-http-create.md).

## Objetivo

- Ampliar a trait e as duas implementações juntas
- Consultar e ordenar registros
- Converter coleções para respostas JSON

## Construção

Agora ampliamos o fluxo já conhecido com `GET /tasks`. Não adicionamos bibliotecas nem paginação. A resposta é um array JSON, inclusive `[]` quando não há tarefas.

O contrato ganha `find_all`. Atualize no mesmo checkpoint as duas implementações: a fake usada pela aplicação e a implementação Turso. A listagem ordena por nome e ID; o SQL usa `ORDER BY name, id`. A leitura percorre as linhas com `while let Some(row)` e reconstrói entidades com `Task::new`.

`ListTasks` depende somente do contrato. O handler converte cada entidade em `TaskResponse`. A rota `/tasks` passa a aceitar POST e GET.

A montagem agora precisa entregar repositórios a dois casos de uso. Cada construtor recebe seu repositório por valor. Derivamos Clone no adaptador porque `toasty::Db` implementa Clone e os clones compartilham o pool com acesso ao mesmo banco. Isso permite construir os serviços sem transferir duas vezes a posse do mesmo valor.

Os testes novos são três da aplicação, quatro da consulta Turso e três do GET. O módulo tests/mod.rs separa saves.rs e queries.rs, com support.rs para abrir bancos isolados. A consulta também rejeita nome/descrição inválidos armazenados diretamente no SQL. Os testes HTTP ficam em arquivos separados por operação.

## Arquivos deste checkpoint

Todos os caminhos são relativos à raiz da API 01. Substitua cada arquivo pelo bloco completo; arquivos não listados permanecem como na aula anterior.

### [src/app/tests/list_tasks.rs](../../src/app/tests/list_tasks.rs)

<!-- file: src/app/tests/list_tasks.rs -->
```rust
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

### [src/app/tests/mod.rs](../../src/app/tests/mod.rs)

<!-- file: src/app/tests/mod.rs -->
```rust
mod create_task;
mod list_tasks;
mod support;
```

### [src/features/task/app/interfaces/task_repository.rs](../../src/features/task/app/interfaces/task_repository.rs)

<!-- file: src/features/task/app/interfaces/task_repository.rs -->
```rust
use crate::features::task::domain::task::Task;

pub trait TaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String>;
    async fn find_all(&self) -> Result<Vec<Task>, String>;
}
```

### [src/features/task/app/usecases/list_tasks.rs](../../src/features/task/app/usecases/list_tasks.rs)

<!-- file: src/features/task/app/usecases/list_tasks.rs -->
```rust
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

### [src/features/task/app/usecases/mod.rs](../../src/features/task/app/usecases/mod.rs)

<!-- file: src/features/task/app/usecases/mod.rs -->
```rust
pub mod create_task;
pub mod list_tasks;

#[cfg(test)]
mod test_repository;
```

### [src/features/task/app/usecases/test_repository.rs](../../src/features/task/app/usecases/test_repository.rs)

<!-- file: src/features/task/app/usecases/test_repository.rs -->
```rust
use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};
use std::sync::Mutex;
#[derive(Default)]
pub(super) struct InMemoryTaskRepository {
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

### [src/features/task/infra/http/list_tasks.rs](../../src/features/task/infra/http/list_tasks.rs)

<!-- file: src/features/task/infra/http/list_tasks.rs -->
```rust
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

### [src/features/task/infra/http/mod.rs](../../src/features/task/infra/http/mod.rs)

<!-- file: src/features/task/infra/http/mod.rs -->
```rust
pub mod create_task;
pub mod list_tasks;
pub mod routes;
pub mod task_response;
```

### [src/features/task/infra/http/routes.rs](../../src/features/task/infra/http/routes.rs)

<!-- file: src/features/task/infra/http/routes.rs -->
```rust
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

### [src/features/task/infra/services.rs](../../src/features/task/infra/services.rs)

<!-- file: src/features/task/infra/services.rs -->
```rust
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

### [src/features/task/infra/turso/find_tasks.rs](../../src/features/task/infra/turso/find_tasks.rs)

<!-- file: src/features/task/infra/turso/find_tasks.rs -->
```rust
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

### [Modelagem da tabela tasks](../../src/features/task/infra/turso/task_row.rs)

<!-- file: src/features/task/infra/turso/task_row.rs -->
```rust
use crate::features::task::domain::task::Task;

#[derive(Debug, toasty::Model)]
#[table = "tasks"]
pub(super) struct TaskRow {
    #[key]
    pub(super) id: String,
    pub(super) name: String,
    pub(super) description: Option<String>,
}

impl TaskRow {
    pub(super) fn into_task(self) -> Result<Task, String> {
        Task::new(self.id, self.name, self.description)
    }
}
```

### [src/features/task/infra/turso/mod.rs](../../src/features/task/infra/turso/mod.rs)

<!-- file: src/features/task/infra/turso/mod.rs -->
```rust
mod find_tasks;
mod save_task;
mod task_row;
pub mod turso_task_repository;

#[cfg(test)]
mod tests;
```

### [src/features/task/infra/turso/tests/mod.rs](../../src/features/task/infra/turso/tests/mod.rs)

<!-- file: src/features/task/infra/turso/tests/mod.rs -->
```rust
mod queries;
mod saves;
mod support;
```

### [src/features/task/infra/turso/tests/queries.rs](../../src/features/task/infra/turso/tests/queries.rs)

<!-- file: src/features/task/infra/turso/tests/queries.rs -->
```rust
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

### [src/features/task/infra/turso/turso_task_repository.rs](../../src/features/task/infra/turso/turso_task_repository.rs)

<!-- file: src/features/task/infra/turso/turso_task_repository.rs -->
```rust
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

## Verificar antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **34 testes passando**. Uma execução com zero testes não comprova esta etapa. Confira as declarações de módulos e os blocos `#[cfg(test)]`.

Próxima aula: [Atualizar tarefas com PUT /tasks/{id}](08-update.md).
