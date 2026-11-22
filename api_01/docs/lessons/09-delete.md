# 09 — Excluir tarefas com DELETE /tasks/{id}

[Índice da trilha](../README.md)

Pré-requisito: [Atualizar tarefas com PUT /tasks/{id}](08-update.md).

## Objetivo

- Excluir pelo ID
- Distinguir `DeleteTaskOutcome::NotFound` de `Err`
- Responder 204 sem corpo e 404 na ausência

## Construção

Fechamos o CRUD com `DELETE /tasks/{id}`. A requisição precisa somente do ID; não recebe corpo JSON.

O contrato devolve `Result<DeleteTaskOutcome, String>`. O caso de uso repassa o resultado. O handler converte `Deleted` em 204 sem corpo, `NotFound` em 404 e uma falha em 500. Um DELETE que não encontra o ID não deve ser tratado como falha de banco.

No fake, `retain` mantém as tarefas com ID diferente do solicitado. No Turso, um DELETE parametrizado informa quantas linhas foram afetadas. O caminho `/tasks/{id}` passa a aceitar tanto PUT quanto DELETE.

Os nove testes novos verificam exclusão seletiva, ausência, falha e corpo vazio. Excluir novamente o mesmo ID retorna 404. Não geramos resposta JSON no sucesso do DELETE.

Ao terminar esta aula, os arquivos abaixo completam a árvore da implementação atual. Alguns arquivos de módulos e de montagem aparecem novamente porque ganham a nova operação. Mantenha as outras declarações e os testes que já existiam.

Os testes SQL de exclusão ficam em tests/deletes.rs, declarados no mesmo tests/mod.rs das demais operações.

## Arquivos deste checkpoint

Todos os caminhos são relativos à raiz da API 01. Substitua cada arquivo pelo bloco completo; arquivos não listados permanecem como na aula anterior.

### [src/app/tests/delete_task.rs](../../src/app/tests/delete_task.rs)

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

### [src/app/tests/mod.rs](../../src/app/tests/mod.rs)

<!-- file: src/app/tests/mod.rs -->
```rust
mod create_task;
mod delete_task;
mod list_tasks;
mod support;
mod update_task;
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

### [src/features/task/app/usecases/delete_task.rs](../../src/features/task/app/usecases/delete_task.rs)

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

### [src/features/task/app/usecases/mod.rs](../../src/features/task/app/usecases/mod.rs)

<!-- file: src/features/task/app/usecases/mod.rs -->
```rust
pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod update_task;

#[cfg(test)]
mod test_repository;
```

### [src/features/task/app/usecases/test_repository.rs](../../src/features/task/app/usecases/test_repository.rs)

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

### [src/features/task/infra/http/delete_task.rs](../../src/features/task/infra/http/delete_task.rs)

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

### [src/features/task/infra/http/mod.rs](../../src/features/task/infra/http/mod.rs)

<!-- file: src/features/task/infra/http/mod.rs -->
```rust
pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod routes;
pub mod task_response;
pub mod update_task;
```

### [src/features/task/infra/http/routes.rs](../../src/features/task/infra/http/routes.rs)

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

### [src/features/task/infra/services.rs](../../src/features/task/infra/services.rs)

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

### [src/features/task/infra/turso/delete_task.rs](../../src/features/task/infra/turso/delete_task.rs)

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

### [src/features/task/infra/turso/mod.rs](../../src/features/task/infra/turso/mod.rs)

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

### [src/features/task/infra/turso/tests/deletes.rs](../../src/features/task/infra/turso/tests/deletes.rs)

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

### [src/features/task/infra/turso/tests/mod.rs](../../src/features/task/infra/turso/tests/mod.rs)

<!-- file: src/features/task/infra/turso/tests/mod.rs -->
```rust
mod deletes;
mod queries;
mod saves;
mod support;
mod updates;
```

### [src/features/task/infra/turso/turso_task_repository.rs](../../src/features/task/infra/turso/turso_task_repository.rs)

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

## Verificar antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **57 testes passando**. Uma execução com zero testes não comprova esta etapa. Confira as declarações de módulos e os blocos `#[cfg(test)]`.

Próxima aula: [Organização, Clippy e fechamento da versão](10-quality.md).
