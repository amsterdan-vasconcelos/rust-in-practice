# 08 — Atualizar tarefas com PUT /tasks/{id}

[Índice da trilha](../README.md)

Pré-requisito: [Consultar tarefas com GET /tasks](07-list.md).

## Objetivo

- Ler o ID com Path<String>
- Distinguir ausência de falha
- Preservar o ID e substituir os dados

## Construção

Vamos implementar `PUT /tasks/{id}` como substituição dos campos editáveis, não atualização parcial. O nome é obrigatório. Descrição omitida ou null remove a descrição anterior. O ID recebido é preservado; não geramos outro UUID.

A trait ganha `update(&Task) -> Result<UpdateTaskOutcome, String>`. O enum distingue `Updated` de `NotFound`, a partir da quantidade de linhas afetadas. O caso de uso constrói a entidade validada e devolve `Ok(Some(task))`, `Ok(None)` para ausência ou `Err(message)` para falha.

O handler usa `Path<String>` nativo. Ele extrai texto, sem validar o formato UUID. O handler transforma a ausência em 404 usando `ok_or`; falha de persistência vira 500. A validação dos dados precede a atualização, inclusive para um ID inexistente.

O SQL é um único UPDATE parametrizado por ID, preservando as demais tarefas. O teste repete a mesma atualização e confirma que ela continua encontrando a tarefa, sem inserir registros.

Os quatorze testes novos cobrem cinco cenários da aplicação, quatro da operação SQL e cinco do HTTP. Os testes SQL ficam em tests/updates.rs, e o HTTP mantém seu módulo próprio em app/tests/. Não instalamos dependências.

Atualização e remoção de descrição têm cenários próprios. Use mais de uma tarefa para conferir que um UPDATE incorreto sem WHERE não passaria no teste. Os testes SQL ficam em tests/updates.rs, separados do código da operação.

## Arquivos deste checkpoint

Todos os caminhos são relativos à raiz da API 01. Substitua cada arquivo pelo bloco completo; arquivos não listados permanecem como na aula anterior.

### [src/app/tests/mod.rs](../../src/app/tests/mod.rs)

<!-- file: src/app/tests/mod.rs -->
```rust
mod create_task;
mod list_tasks;
mod support;
mod update_task;
```

### [src/app/tests/update_task.rs](../../src/app/tests/update_task.rs)

<!-- file: src/app/tests/update_task.rs -->
```rust
use axum::{Router, http::StatusCode, response::Response};
use serde_json::{Value, json};

use super::support::{create_task, json_body, request, task_count, test_app, text_body};

async fn put_task(app: &Router, id: &str, body: &str) -> Response {
    request(
        app,
        "PUT",
        &format!("/tasks/{id}"),
        body,
        "application/json",
    )
    .await
}

#[tokio::test]
async fn updates_task_and_preserves_id() {
    let (app, database) = test_app().await;
    let original = create_task(&app, "Original", Some("Descrição anterior")).await;
    let other = create_task(&app, "Outra", Some("Preservar")).await;
    let id = original["id"].as_str().unwrap();

    let response = put_task(
        &app,
        id,
        r#"{"name":"  Revisar Rust  ","description":"Nova descrição"}"#,
    )
    .await;

    assert_eq!(response.status(), StatusCode::OK);

    let updated: Value = json_body(response).await;

    assert_eq!(
        updated,
        json!({
            "id": id,
            "name": "Revisar Rust",
            "description": "Nova descrição"
        })
    );

    let rows = toasty::sql::query("SELECT name, description FROM tasks WHERE id = ?1")
        .bind(id)
        .exec(&mut database.clone())
        .await
        .unwrap();

    let row = rows[0].as_record_unwrap();

    assert_eq!(row[0].as_str().unwrap(), "Revisar Rust");
    assert_eq!(row[1].as_str().unwrap(), "Nova descrição");

    assert_eq!(task_count(&database).await, 2);
    let other_id = other["id"].as_str().unwrap();
    let rows = toasty::sql::query("SELECT name, description FROM tasks WHERE id = ?1")
        .bind(other_id)
        .exec(&mut database.clone())
        .await
        .unwrap();
    let row = rows[0].as_record_unwrap();
    assert_eq!(row[0].as_str().unwrap(), "Outra");
    assert_eq!(row[1].as_str().unwrap(), "Preservar");
}

#[tokio::test]
async fn absent_or_null_description_removes_previous_value() {
    let (app, database) = test_app().await;

    for body in [
        r#"{"name":"Revisar"}"#,
        r#"{"name":"Revisar","description":null}"#,
    ] {
        let original = create_task(&app, "Original", Some("Descrição anterior")).await;
        let id = original["id"].as_str().unwrap();

        let response = put_task(&app, id, body).await;

        assert_eq!(response.status(), StatusCode::OK);

        let updated: Value = json_body(response).await;

        assert_eq!(updated["description"], Value::Null);

        let rows = toasty::sql::query("SELECT description FROM tasks WHERE id = ?1")
            .bind(id)
            .exec(&mut database.clone())
            .await
            .unwrap();

        assert_eq!(rows[0].as_record_unwrap()[0], toasty::stmt::Value::Null);
    }
}

#[tokio::test]
async fn missing_task_returns_not_found() {
    let (app, database) = test_app().await;

    let response = put_task(
        &app,
        &uuid::Uuid::new_v4().to_string(),
        r#"{"name":"Revisar"}"#,
    )
    .await;

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(text_body(response).await, "tarefa não encontrada");
    assert_eq!(task_count(&database).await, 0);
}

#[tokio::test]
async fn rejects_invalid_requests_without_changing_task() {
    let (app, database) = test_app().await;
    let original = create_task(&app, "Original", Some("Descrição anterior")).await;
    let id = original["id"].as_str().unwrap();

    for (body, expected) in [
        (json!({"name":"   "}).to_string(), StatusCode::BAD_REQUEST),
        (
            json!({"name":"a".repeat(201)}).to_string(),
            StatusCode::BAD_REQUEST,
        ),
        (
            json!({
                "name":"Nome",
                "description":"a".repeat(5_001)
            })
            .to_string(),
            StatusCode::BAD_REQUEST,
        ),
        ("{}".to_string(), StatusCode::UNPROCESSABLE_ENTITY),
        (
            r#"{"name":123}"#.to_string(),
            StatusCode::UNPROCESSABLE_ENTITY,
        ),
        (r#"{"name":"#.to_string(), StatusCode::BAD_REQUEST),
    ] {
        assert_eq!(put_task(&app, id, &body).await.status(), expected);
    }

    let rows = toasty::sql::query("SELECT name, description FROM tasks WHERE id = ?1")
        .bind(id)
        .exec(&mut database.clone())
        .await
        .unwrap();

    let row = rows[0].as_record_unwrap();

    assert_eq!(row[0].as_str().unwrap(), "Original");
    assert_eq!(row[1].as_str().unwrap(), "Descrição anterior");
}

#[tokio::test]
async fn persistence_failure_returns_internal_server_error() {
    let (app, database) = test_app().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database.clone())
        .await
        .unwrap();

    let response = put_task(&app, "missing", r#"{"name":"Nome"}"#).await;

    assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);

    assert_eq!(
        text_body(response).await,
        "não foi possível atualizar a tarefa"
    );
}
```

### [src/features/task/app/interfaces/task_repository.rs](../../src/features/task/app/interfaces/task_repository.rs)

<!-- file: src/features/task/app/interfaces/task_repository.rs -->
```rust
use crate::features::task::domain::task::Task;

#[derive(Debug, PartialEq, Eq)]
pub enum UpdateTaskOutcome {
    Updated,
    NotFound,
}

pub trait TaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String>;
    async fn find_all(&self) -> Result<Vec<Task>, String>;
    async fn update(&self, task: &Task) -> Result<UpdateTaskOutcome, String>;
}
```

### [src/features/task/app/usecases/mod.rs](../../src/features/task/app/usecases/mod.rs)

<!-- file: src/features/task/app/usecases/mod.rs -->
```rust
pub mod create_task;
pub mod list_tasks;
pub mod update_task;

#[cfg(test)]
mod test_repository;
```

### [src/features/task/app/usecases/test_repository.rs](../../src/features/task/app/usecases/test_repository.rs)

<!-- file: src/features/task/app/usecases/test_repository.rs -->
```rust
use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
};
use std::sync::Mutex;
#[derive(Default)]
pub(super) struct InMemoryTaskRepository {
    pub(super) tasks: Mutex<Vec<Task>>,
    pub(super) fail_on_save: bool,
    pub(super) fail_on_find: bool,
    pub(super) fail_on_update: bool,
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

    async fn update(&self, task: &Task) -> Result<UpdateTaskOutcome, String> {
        if self.fail_on_update {
            return Err("falha simulada ao atualizar a tarefa".to_string());
        }

        let mut tasks = self.tasks.lock().unwrap();

        for index in 0..tasks.len() {
            if tasks[index].id == task.id {
                tasks[index] = task.clone();

                return Ok(UpdateTaskOutcome::Updated);
            }
        }

        Ok(UpdateTaskOutcome::NotFound)
    }
}
```

### [src/features/task/app/usecases/update_task.rs](../../src/features/task/app/usecases/update_task.rs)

<!-- file: src/features/task/app/usecases/update_task.rs -->
```rust
use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
};

pub struct UpdateTask<R> {
    repository: R,
}

impl<R: TaskRepository> UpdateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        id: String,
        name: String,
        description: Option<String>,
    ) -> Result<Option<Task>, String> {
        let task = Task::new(id, name, description)?;

        match self.repository.update(&task).await? {
            UpdateTaskOutcome::Updated => Ok(Some(task)),
            UpdateTaskOutcome::NotFound => Ok(None),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::super::test_repository::InMemoryTaskRepository;
    use super::*;

    async fn prepared_usecase() -> UpdateTask<InMemoryTaskRepository> {
        let repository = InMemoryTaskRepository::default();

        let task = Task::new(
            "1".to_string(),
            "Original".to_string(),
            Some("Descrição".to_string()),
        )
        .unwrap();

        repository.save(&task).await.unwrap();

        UpdateTask::new(repository)
    }

    async fn check_update(description: Option<String>) {
        let usecase = prepared_usecase().await;
        let other = Task::new(
            "2".to_string(),
            "Outra".to_string(),
            Some("Preservar".to_string()),
        )
        .unwrap();
        usecase.repository.save(&other).await.unwrap();
        let task = usecase
            .execute(
                "1".to_string(),
                "  Revisar Rust  ".to_string(),
                description.clone(),
            )
            .await
            .unwrap()
            .unwrap();
        assert_eq!(task.id, "1");
        assert_eq!(task.name, "Revisar Rust");
        assert_eq!(task.description, description);
        let stored = usecase.repository.find_all().await.unwrap();
        assert_eq!(stored.len(), 2);
        let updated = stored.iter().find(|item| item.id == "1").unwrap();
        assert_eq!(updated.name, task.name);
        assert_eq!(updated.description, description);
        let preserved = stored.iter().find(|item| item.id == other.id).unwrap();
        assert_eq!(preserved.name, other.name);
        assert_eq!(preserved.description, other.description);
    }

    #[tokio::test]
    async fn updates_only_requested_task_and_preserves_identity() {
        check_update(Some("Nova descrição".to_string())).await;
    }

    #[tokio::test]
    async fn removes_previous_description() {
        check_update(None).await;
    }

    #[tokio::test]
    async fn returns_none_without_inserting_missing_task() {
        let usecase = prepared_usecase().await;

        let result = usecase
            .execute("missing".to_string(), "Nome".to_string(), None)
            .await
            .unwrap();

        assert!(result.is_none());
        assert_eq!(usecase.repository.find_all().await.unwrap().len(), 1);
    }

    #[tokio::test]
    async fn invalid_fields_leave_task_unchanged() {
        let usecase = prepared_usecase().await;

        for (name, description) in [
            ("   ".to_string(), None),
            ("Nome".to_string(), Some("a".repeat(5_001))),
        ] {
            let result = usecase.execute("1".to_string(), name, description).await;

            assert!(result.is_err());
        }

        let stored = usecase.repository.find_all().await.unwrap();

        assert_eq!(stored[0].name, "Original");
        assert_eq!(stored[0].description, Some("Descrição".to_string()));
    }

    #[tokio::test]
    async fn returns_repository_failure() {
        let original = Task::new(
            "1".to_string(),
            "Original".to_string(),
            Some("Descrição".to_string()),
        )
        .unwrap();
        let repository = InMemoryTaskRepository {
            tasks: std::sync::Mutex::new(vec![original.clone()]),
            fail_on_update: true,
            ..Default::default()
        };

        let usecase = UpdateTask::new(repository);
        let result = usecase
            .execute("1".to_string(), "Nome".to_string(), None)
            .await;

        assert_eq!(result.unwrap_err(), "falha simulada ao atualizar a tarefa");
        let stored = usecase.repository.tasks.lock().unwrap();
        assert_eq!(stored.len(), 1);
        assert_eq!(stored[0].name, original.name);
        assert_eq!(stored[0].description, original.description);
    }
}
```

### [src/features/task/infra/http/mod.rs](../../src/features/task/infra/http/mod.rs)

<!-- file: src/features/task/infra/http/mod.rs -->
```rust
pub mod create_task;
pub mod list_tasks;
pub mod routes;
pub mod task_response;
pub mod update_task;
```

### [src/features/task/infra/http/routes.rs](../../src/features/task/infra/http/routes.rs)

<!-- file: src/features/task/infra/http/routes.rs -->
```rust
use crate::features::task::infra::{
    http::{create_task::create_task, list_tasks::list_tasks, update_task::update_task},
    services::TaskServices,
};

use axum::{
    Router,
    routing::{post, put},
};
use std::sync::Arc;
pub fn router() -> Router<Arc<TaskServices>> {
    Router::new()
        .route("/tasks", post(create_task).get(list_tasks))
        .route("/tasks/{id}", put(update_task))
}
```

### [src/features/task/infra/http/update_task.rs](../../src/features/task/infra/http/update_task.rs)

<!-- file: src/features/task/infra/http/update_task.rs -->
```rust
use std::sync::Arc;

use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
};
use serde::Deserialize;

use crate::features::task::{
    domain::task::{validate_description, validate_name},
    infra::{http::task_response::TaskResponse, services::TaskServices},
};

#[derive(Deserialize)]
pub struct UpdateTaskRequest {
    name: String,
    description: Option<String>,
}

pub async fn update_task(
    State(services): State<Arc<TaskServices>>,
    Path(id): Path<String>,
    Json(request): Json<UpdateTaskRequest>,
) -> Result<Json<TaskResponse>, (StatusCode, String)> {
    let name = validate_name(request.name).map_err(|message| (StatusCode::BAD_REQUEST, message))?;

    let description = match request.description {
        Some(text) => {
            Some(validate_description(text).map_err(|message| (StatusCode::BAD_REQUEST, message))?)
        }
        None => None,
    };

    let task = services
        .update
        .execute(id, name, description)
        .await
        .map_err(|_| {
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                "não foi possível atualizar a tarefa".to_string(),
            )
        })?
        .ok_or((StatusCode::NOT_FOUND, "tarefa não encontrada".to_string()))?;

    Ok(Json(task.into()))
}
```

### [src/features/task/infra/services.rs](../../src/features/task/infra/services.rs)

<!-- file: src/features/task/infra/services.rs -->
```rust
use toasty::Db;

use crate::features::task::{
    app::usecases::{create_task::CreateTask, list_tasks::ListTasks, update_task::UpdateTask},
    infra::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
    pub list: ListTasks<TursoTaskRepository>,
    pub update: UpdateTask<TursoTaskRepository>,
}
impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository.clone()),
            list: ListTasks::new(repository.clone()),
            update: UpdateTask::new(repository),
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

### [src/features/task/infra/turso/mod.rs](../../src/features/task/infra/turso/mod.rs)

<!-- file: src/features/task/infra/turso/mod.rs -->
```rust
mod find_tasks;
mod save_task;
mod task_row;
pub mod turso_task_repository;
mod update_task;

#[cfg(test)]
mod tests;
```

### [src/features/task/infra/turso/tests/mod.rs](../../src/features/task/infra/turso/tests/mod.rs)

<!-- file: src/features/task/infra/turso/tests/mod.rs -->
```rust
mod queries;
mod saves;
mod support;
mod updates;
```

### [src/features/task/infra/turso/tests/updates.rs](../../src/features/task/infra/turso/tests/updates.rs)

<!-- file: src/features/task/infra/turso/tests/updates.rs -->
```rust
use super::support::test_database;
use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
    infra::turso::turso_task_repository::TursoTaskRepository,
};

async fn check_update(description: Option<String>) {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    for id in ["1", "2"] {
        let task = Task::new(
            id.to_string(),
            "Original".to_string(),
            Some("Descrição".to_string()),
        )
        .unwrap();

        repository.save(&task).await.unwrap();
    }

    let task = Task::new("1".to_string(), "Novo".to_string(), description.clone()).unwrap();

    assert_eq!(
        repository.update(&task).await.unwrap(),
        UpdateTaskOutcome::Updated
    );
    assert_eq!(
        repository.update(&task).await.unwrap(),
        UpdateTaskOutcome::Updated
    );

    let tasks = repository.find_all().await.unwrap();

    assert_eq!(tasks.len(), 2);

    let updated = tasks.iter().find(|task| task.id == "1").unwrap();

    assert_eq!(updated.name, "Novo");
    assert_eq!(updated.description, description);

    let other = tasks.iter().find(|task| task.id == "2").unwrap();

    assert_eq!(other.name, "Original");
    assert_eq!(other.description, Some("Descrição".to_string()));
}

#[tokio::test]
async fn updates_only_requested_task_and_supports_repeated_put() {
    check_update(Some("Nova descrição".to_string())).await;
}

#[tokio::test]
async fn removes_previous_description() {
    check_update(None).await;
}

#[tokio::test]
async fn missing_task_returns_not_found_without_inserting() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    let task = Task::new("missing".to_string(), "Nome".to_string(), None).unwrap();

    assert_eq!(
        repository.update(&task).await.unwrap(),
        UpdateTaskOutcome::NotFound
    );
    assert!(repository.find_all().await.unwrap().is_empty());
}

#[tokio::test]
async fn returns_update_failure() {
    let mut database = test_database().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database)
        .await
        .unwrap();

    let repository = TursoTaskRepository::new(database);

    let task = Task::new("1".to_string(), "Nome".to_string(), None).unwrap();

    assert_eq!(
        repository.update(&task).await.unwrap_err(),
        "não foi possível atualizar a tarefa"
    );
}
```

### [src/features/task/infra/turso/turso_task_repository.rs](../../src/features/task/infra/turso/turso_task_repository.rs)

<!-- file: src/features/task/infra/turso/turso_task_repository.rs -->
```rust
use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
    infra::turso::{find_tasks::find_tasks, save_task::save_task, update_task::update_task},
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

    async fn update(&self, task: &Task) -> Result<UpdateTaskOutcome, String> {
        update_task(&self.database, task).await
    }
}
```

### [src/features/task/infra/turso/update_task.rs](../../src/features/task/infra/turso/update_task.rs)

<!-- file: src/features/task/infra/turso/update_task.rs -->
```rust
use toasty::Db;

use crate::features::task::{
    app::interfaces::task_repository::UpdateTaskOutcome, domain::task::Task,
};

pub(super) async fn update_task(database: &Db, task: &Task) -> Result<UpdateTaskOutcome, String> {
    let mut database = database.clone();
    let affected =
        toasty::sql::statement("UPDATE tasks SET name = ?1, description = ?2 WHERE id = ?3")
            .bind(task.name.as_str())
            .bind_typed(task.description.clone(), toasty::schema::db::Type::Text)
            .bind(task.id.as_str())
            .exec(&mut database)
            .await
            .map_err(|_| "não foi possível atualizar a tarefa".to_string())?;

    Ok(if affected > 0 {
        UpdateTaskOutcome::Updated
    } else {
        UpdateTaskOutcome::NotFound
    })
}
```

## Verificar antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **48 testes passando**. Uma execução com zero testes não comprova esta etapa. Confira as declarações de módulos e os blocos `#[cfg(test)]`.

Próxima aula: [Excluir tarefas com DELETE /tasks/{id}](09-delete.md).
