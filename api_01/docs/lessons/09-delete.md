# 09 — Excluir tarefas com DELETE /tasks/{id}

[Índice da trilha](../README.md)

Pré-requisito: [Atualizar tarefas com PUT /tasks/{id}](08-update.md).

A última operação do CRUD é apagar uma tarefa pelo ID. O cliente vai usar `DELETE /tasks/{id}`.

Todos os caminhos e comandos abaixo partem de `api_01`. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.

## Objetivo

- Pedir ao repositório a exclusão pelo ID
- Distinguir exclusão, ausência e falha técnica
- Devolver o status correto e verificar que a resposta de sucesso vem vazia

## 1. Escreva a operação na aplicação

### `src/features/task/app/interfaces/task_repository.rs`

<!-- file: src/features/task/app/interfaces/task_repository.rs -->
```rust
use crate::features::task::domain::task::Task;

#[derive(Debug, PartialEq, Eq)]
pub enum UpdateTaskOutcome {
    Updated,
    NotFound,
}

#[derive(Debug, PartialEq, Eq)]
pub enum DeleteTaskOutcome {
    Deleted,
    NotFound,
}

pub trait TaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String>;
    async fn find_all(&self) -> Result<Vec<Task>, String>;
    async fn update(&self, task: &Task) -> Result<UpdateTaskOutcome, String>;
    async fn delete(&self, id: &str) -> Result<DeleteTaskOutcome, String>;
}
```

`delete` recebe o ID emprestado. `Deleted` confirma a exclusão e `NotFound` informa que o registro estava ausente. Uma falha técnica continua representada por `Err`.

**Arquivo** `src/features/task/app/usecases/delete_task.rs`

```rust
use crate::features::task::app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository};

pub struct DeleteTask<R> {
    repository: R,
}

impl<R: TaskRepository> DeleteTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: String) -> Result<DeleteTaskOutcome, String> {
        self.repository.delete(&id).await
    }
}
```

`DeleteTask::execute` recebe o ID e passa uma referência ao repositório. Ele devolve o resultado da operação para que o handler decida qual resposta HTTP enviar.

**Arquivo** `src/features/task/app/usecases/mod.rs`

```rust
pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod update_task;
```

Declare o novo caso de uso em `usecases`. Os módulos das outras operações continuam disponíveis.

## 2. Implemente a operação no banco

### `src/features/task/infra/turso/delete_task.rs`

<!-- file: src/features/task/infra/turso/delete_task.rs -->
```rust
use toasty::Db;

use crate::features::task::app::interfaces::task_repository::DeleteTaskOutcome;

pub(super) async fn delete_task(database: &Db, id: &str) -> Result<DeleteTaskOutcome, String> {
    let mut database = database.clone();
    let affected = toasty::sql::statement("DELETE FROM tasks WHERE id = ?1")
        .bind(id)
        .exec(&mut database)
        .await
        .map_err(|_| "não foi possível excluir a tarefa".to_string())?;

    Ok(if affected > 0 {
        DeleteTaskOutcome::Deleted
    } else {
        DeleteTaskOutcome::NotFound
    })
}
```

O `bind(id)` preenche o parâmetro de `WHERE id = ?1`. O número de linhas afetadas indica se a tarefa existia. Zero linhas vira `NotFound`.

### `src/features/task/infra/turso/turso_task_repository.rs`

<!-- file: src/features/task/infra/turso/turso_task_repository.rs -->
```rust
use toasty::Db;

use crate::features::task::{
    app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
    infra::turso::{
        delete_task::delete_task, find_tasks::find_tasks, save_task::save_task,
        update_task::update_task,
    },
};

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

    async fn delete(&self, id: &str) -> Result<DeleteTaskOutcome, String> {
        delete_task(&self.database, id).await
    }
}
```

Acrescente `delete` à implementação da trait do repositório. O método delega a exclusão para a função SQL.

**Arquivo** `src/features/task/infra/turso/mod.rs`

```rust
mod delete_task;
mod find_tasks;
mod save_task;
mod task_row;
pub mod turso_task_repository;
mod update_task;
```

O novo arquivo de persistência fica dentro do adaptador Turso.

## 3. Conecte o serviço e exponha a rota

**Arquivo** `src/features/task/infra/services.rs`

```rust
use toasty::Db;

use crate::features::task::{
    app::usecases::{
        create_task::CreateTask, delete_task::DeleteTask, list_tasks::ListTasks,
        update_task::UpdateTask,
    },
    infra::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
    pub list: ListTasks<TursoTaskRepository>,
    pub update: UpdateTask<TursoTaskRepository>,
    pub delete: DeleteTask<TursoTaskRepository>,
}

impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);

        Self {
            create: CreateTask::new(repository.clone()),
            list: ListTasks::new(repository.clone()),
            update: UpdateTask::new(repository.clone()),
            delete: DeleteTask::new(repository),
        }
    }
}
```

`TaskServices` passa a montar também `DeleteTask`. Os quatro casos de uso recebem repositórios com acesso ao mesmo banco.

### `src/features/task/infra/http/delete_task.rs`

<!-- file: src/features/task/infra/http/delete_task.rs -->
```rust
use std::sync::Arc;

use axum::{
    extract::{Path, State},
    http::StatusCode,
};

use crate::features::task::{
    app::interfaces::task_repository::DeleteTaskOutcome, infra::services::TaskServices,
};

pub async fn delete_task(
    State(services): State<Arc<TaskServices>>,
    Path(id): Path<String>,
) -> Result<StatusCode, (StatusCode, String)> {
    let outcome = services.delete.execute(id).await.map_err(|_| {
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            "não foi possível excluir a tarefa".to_string(),
        )
    })?;

    match outcome {
        DeleteTaskOutcome::Deleted => Ok(StatusCode::NO_CONTENT),
        DeleteTaskOutcome::NotFound => {
            Err((StatusCode::NOT_FOUND, "tarefa não encontrada".to_string()))
        }
    }
}
```

`Path<String>` extrai o ID. O `match` responde **204** com corpo vazio quando a tarefa é excluída, **404** quando o ID estava ausente ou **500** se o repositório devolveu erro.

### `src/features/task/infra/http/mod.rs`

<!-- file: src/features/task/infra/http/mod.rs -->
```rust
pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod routes;
pub mod task_response;
pub mod update_task;
```

Acrescente o novo handler aos módulos HTTP da feature.

### `src/features/task/infra/http/routes.rs`

<!-- file: src/features/task/infra/http/routes.rs -->
```rust
use std::sync::Arc;

use axum::{
    Router,
    routing::{post, put},
};

use crate::features::task::infra::{
    http::{
        create_task::create_task, delete_task::delete_task, list_tasks::list_tasks,
        update_task::update_task,
    },
    services::TaskServices,
};

pub fn router() -> Router<Arc<TaskServices>> {
    Router::new()
        .route("/tasks", post(create_task).get(list_tasks))
        .route("/tasks/{id}", put(update_task).delete(delete_task))
}
```

`.delete(delete_task)` acrescenta o DELETE ao caminho que já atende PUT. O método da requisição define qual handler vai executar.

## 4. Acrescente e rode os testes

### `src/features/task/app/usecases/test_repository.rs`

<!-- file: src/features/task/app/usecases/test_repository.rs -->
```rust
use std::sync::Mutex;

use crate::features::task::{
    app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
};

#[derive(Default)]
pub(super) struct InMemoryTaskRepository {
    pub(super) tasks: Mutex<Vec<Task>>,
    pub(super) fail_on_save: bool,
    pub(super) fail_on_find: bool,
    pub(super) fail_on_update: bool,
    pub(super) fail_on_delete: bool,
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

    async fn delete(&self, id: &str) -> Result<DeleteTaskOutcome, String> {
        if self.fail_on_delete {
            return Err("falha simulada ao excluir a tarefa".to_string());
        }

        let mut tasks = self.tasks.lock().unwrap();
        let before = tasks.len();

        tasks.retain(|task| task.id != id);

        Ok(if tasks.len() < before {
            DeleteTaskOutcome::Deleted
        } else {
            DeleteTaskOutcome::NotFound
        })
    }
}
```

`retain` mantém no vetor as tarefas cujo ID é diferente do solicitado. Comparar o tamanho antes e depois indica se alguma foi apagada.

### `src/features/task/app/usecases/mod.rs`

<!-- file: src/features/task/app/usecases/mod.rs -->
```rust
pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod update_task;

#[cfg(test)]
mod test_repository;
```

O módulo de testes da aplicação continua carregando o repositório em memória.

### `src/features/task/app/usecases/delete_task.rs`

<!-- file: src/features/task/app/usecases/delete_task.rs -->
```rust
use crate::features::task::app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository};

pub struct DeleteTask<R> {
    repository: R,
}

impl<R: TaskRepository> DeleteTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: String) -> Result<DeleteTaskOutcome, String> {
        self.repository.delete(&id).await
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::features::task::{
        app::usecases::test_repository::InMemoryTaskRepository, domain::task::Task,
    };

    async fn prepared_usecase() -> DeleteTask<InMemoryTaskRepository> {
        let repository = InMemoryTaskRepository::default();

        for id in ["1", "2"] {
            let task = Task::new(id.to_string(), "Estudar".to_string(), None).unwrap();

            repository.save(&task).await.unwrap();
        }

        DeleteTask::new(repository)
    }

    #[tokio::test]
    async fn deletes_only_requested_task() {
        let usecase = prepared_usecase().await;

        assert_eq!(
            usecase.execute("1".to_string()).await.unwrap(),
            DeleteTaskOutcome::Deleted
        );

        let tasks = usecase.repository.find_all().await.unwrap();

        assert_eq!(tasks.len(), 1);
        assert_eq!(tasks[0].id, "2");

        assert_eq!(
            usecase.execute("1".to_string()).await.unwrap(),
            DeleteTaskOutcome::NotFound
        );
    }

    #[tokio::test]
    async fn missing_task_returns_not_found_without_changing_others() {
        let usecase = prepared_usecase().await;

        assert_eq!(
            usecase.execute("missing".to_string()).await.unwrap(),
            DeleteTaskOutcome::NotFound
        );

        assert_eq!(usecase.repository.find_all().await.unwrap().len(), 2);
    }

    #[tokio::test]
    async fn returns_repository_failure() {
        let repository = InMemoryTaskRepository {
            fail_on_delete: true,
            ..Default::default()
        };

        let result = DeleteTask::new(repository).execute("1".to_string()).await;

        assert_eq!(result.unwrap_err(), "falha simulada ao excluir a tarefa");
    }
}
```

**Aplicação · 3 testes novos.** Os cenários conferem a exclusão, o resultado para um ID ausente e a propagação da falha do repositório.

### `src/features/task/infra/turso/tests/deletes.rs`

<!-- file: src/features/task/infra/turso/tests/deletes.rs -->
```rust
use super::support::test_database;
use crate::features::task::{
    app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository},
    domain::task::Task,
    infra::turso::turso_task_repository::TursoTaskRepository,
};

#[tokio::test]
async fn deletes_only_requested_task() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    for id in ["1", "2"] {
        let task = Task::new(id.to_string(), "Estudar".to_string(), None).unwrap();

        repository.save(&task).await.unwrap();
    }

    assert_eq!(
        repository.delete("1").await.unwrap(),
        DeleteTaskOutcome::Deleted
    );

    let tasks = repository.find_all().await.unwrap();

    assert_eq!(tasks.len(), 1);
    assert_eq!(tasks[0].id, "2");

    assert_eq!(
        repository.delete("1").await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
}

#[tokio::test]
async fn missing_task_returns_not_found() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    assert_eq!(
        repository.delete("missing").await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
    assert!(repository.find_all().await.unwrap().is_empty());
}

#[tokio::test]
async fn returns_delete_failure() {
    let mut database = test_database().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database)
        .await
        .unwrap();

    let repository = TursoTaskRepository::new(database);

    assert_eq!(
        repository.delete("1").await.unwrap_err(),
        "não foi possível excluir a tarefa"
    );
}
```

**Turso · 3 testes novos.** A suíte confere que só o registro escolhido é apagado, que um ID ausente é tratado como `NotFound` e que falhas são propagadas.

### `src/features/task/infra/turso/tests/mod.rs`

<!-- file: src/features/task/infra/turso/tests/mod.rs -->
```rust
mod deletes;
mod queries;
mod saves;
mod support;
mod updates;
```

Acrescente o arquivo da operação à suíte do adaptador.

### `src/features/task/infra/turso/mod.rs`

<!-- file: src/features/task/infra/turso/mod.rs -->
```rust
mod delete_task;
mod find_tasks;
mod save_task;
mod task_row;
pub mod turso_task_repository;
mod update_task;

#[cfg(test)]
mod tests;
```

O módulo `tests` carrega a suíte do Turso quando rodamos os testes.

### `src/features/task/infra/services.rs`

<!-- file: src/features/task/infra/services.rs -->
```rust
use toasty::Db;

use crate::features::task::{
    app::usecases::{
        create_task::CreateTask, delete_task::DeleteTask, list_tasks::ListTasks,
        update_task::UpdateTask,
    },
    infra::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
    pub list: ListTasks<TursoTaskRepository>,
    pub update: UpdateTask<TursoTaskRepository>,
    pub delete: DeleteTask<TursoTaskRepository>,
}

impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);

        Self {
            create: CreateTask::new(repository.clone()),
            list: ListTasks::new(repository.clone()),
            update: UpdateTask::new(repository.clone()),
            delete: DeleteTask::new(repository),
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

### `src/app/tests/delete_task.rs`

<!-- file: src/app/tests/delete_task.rs -->
```rust
use axum::{Router, http::StatusCode, response::Response};

use super::support::{create_task, request, task_count, test_app, text_body};

async fn delete_task(app: &Router, id: &str) -> Response {
    request(
        app,
        "DELETE",
        &format!("/tasks/{id}"),
        "",
        "application/json",
    )
    .await
}

#[tokio::test]
async fn deletes_only_requested_task_and_returns_empty_body() {
    let (app, database) = test_app().await;
    let mut ids = Vec::new();

    for _ in 0..2 {
        let body = create_task(&app, "Estudar", None).await;

        ids.push(body["id"].as_str().unwrap().to_string());
    }

    let response = delete_task(&app, &ids[0]).await;

    assert_eq!(response.status(), StatusCode::NO_CONTENT);
    assert!(text_body(response).await.is_empty());

    assert_eq!(task_count(&database).await, 1);

    let rows = toasty::sql::query("SELECT id FROM tasks")
        .exec(&mut database.clone())
        .await
        .unwrap();

    let remaining_id = rows[0].as_record_unwrap()[0].as_str().unwrap();

    assert_eq!(remaining_id, ids[1]);

    let response = delete_task(&app, &ids[0]).await;

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(text_body(response).await, "tarefa não encontrada");
}

#[tokio::test]
async fn missing_task_returns_not_found() {
    let (app, database) = test_app().await;

    let response = delete_task(&app, &uuid::Uuid::new_v4().to_string()).await;

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(text_body(response).await, "tarefa não encontrada");

    assert_eq!(task_count(&database).await, 0);
}

#[tokio::test]
async fn persistence_failure_returns_internal_server_error() {
    let (app, database) = test_app().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database.clone())
        .await
        .unwrap();

    let response = delete_task(&app, "missing").await;

    assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);

    assert_eq!(
        text_body(response).await,
        "não foi possível excluir a tarefa"
    );
}
```

**HTTP · 3 testes novos.** Os cenários conferem status 204 com corpo vazio e exclusão seletiva, status 404 para ID ausente e status 500 quando o banco falha.

### `src/app/tests/mod.rs`

<!-- file: src/app/tests/mod.rs -->
```rust
mod create_task;
mod delete_task;
mod list_tasks;
mod support;
mod update_task;
```

Acrescente os cenários da nova rota aos testes do router.

```bash
cargo test
```

O resumo deve mostrar **57 testes aprovados**. Os quatro métodos do CRUD já estão cobertos pela suíte.

## 5. Confira sua árvore de arquivos

Sua árvore de arquivos deve ficar assim.

```text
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
    │   │       ├── delete_task.rs
    │   │       ├── list_tasks.rs
    │   │       ├── mod.rs
    │   │       ├── support.rs
    │   │       └── update_task.rs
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
    │   │       │       ├── delete_task.rs
    │   │       │       ├── list_tasks.rs
    │   │       │       ├── mod.rs
    │   │       │       ├── test_repository.rs
    │   │       │       └── update_task.rs
    │   │       ├── domain/
    │   │       │   ├── mod.rs
    │   │       │   └── task.rs
    │   │       ├── infra/
    │   │       │   ├── http/
    │   │       │   │   ├── create_task.rs
    │   │       │   │   ├── delete_task.rs
    │   │       │   │   ├── list_tasks.rs
    │   │       │   │   ├── mod.rs
    │   │       │   │   ├── routes.rs
    │   │       │   │   ├── task_response.rs
    │   │       │   │   └── update_task.rs
    │   │       │   ├── mod.rs
    │   │       │   ├── services.rs
    │   │       │   └── turso/
    │   │       │       ├── delete_task.rs
    │   │       │       ├── find_tasks.rs
    │   │       │       ├── mod.rs
    │   │       │       ├── save_task.rs
    │   │       │       ├── task_row.rs
    │   │       │       ├── tests/
    │   │       │       │   ├── deletes.rs
    │   │       │       │   ├── mod.rs
    │   │       │       │   ├── queries.rs
    │   │       │       │   ├── saves.rs
    │   │       │       │   ├── support.rs
    │   │       │       │   └── updates.rs
    │   │       │       ├── turso_task_repository.rs
    │   │       │       └── update_task.rs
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

Próxima aula: [Organização, Clippy e fechamento da versão](10-quality.md).
