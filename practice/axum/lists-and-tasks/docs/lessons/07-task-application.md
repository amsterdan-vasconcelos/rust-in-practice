# 06 — Casos de uso de tarefas com repositório em memória

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Distinguir lista ausente de falha técnica
- Testar cada operação separadamente
- Simular falhas sem SQLite

## Construção e decisões

Defina o contrato e escreva os quatro casos de uso da feature. Depois, verifique a criação, a listagem, a atualização e a exclusão com o repositório em memória.

## 1. Defina a interface do repositório de tarefas

O contrato de tarefas distingue lista ausente, tarefa ausente e falha de persistência. Comece pela interface que todos os casos de uso vão chamar.

### Crie a pasta

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/features/task/app/interfaces
```

`mkdir -p` prepara `src/features/task/app/interfaces` e cria as pastas pais que estiverem faltando.

Declare `app`, depois `interfaces` e `task_repository`. Por enquanto, `app/mod.rs` declara apenas `interfaces`.

### `src/features/task/mod.rs`

<!-- file: src/features/task/mod.rs -->
```rust
pub mod app;
pub mod domain;
```

O novo módulo `app` reúne os contratos e os casos de uso da feature de tarefas.

### `src/features/task/app/mod.rs`

```rust
pub mod interfaces;
```

Neste passo, a aplicação expõe somente `interfaces`, onde fica o contrato do repositório.

### `src/features/task/app/interfaces/mod.rs`

<!-- file: src/features/task/app/interfaces/mod.rs -->
```rust
pub mod task_repository;
```

O módulo público `task_repository` deixa o contrato e os tipos de resultado disponíveis para os casos de uso e os adaptadores.

### `src/features/task/app/interfaces/task_repository.rs`

<!-- file: src/features/task/app/interfaces/task_repository.rs -->
```rust
use crate::{
    features::{
        list::domain::list_id::ListId,
        task::domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
    },
    shared::pagination::Pagination,
};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum TaskRepositoryError {
    #[error("o repositório de tarefas está temporariamente ocupado")]
    Busy,

    #[error("uma restrição de persistência foi violada")]
    ConstraintViolation,

    #[error("não foi possível acessar o repositório de tarefas")]
    Persistence,
}

#[derive(Debug, PartialEq, Eq)]
pub enum SaveTaskOutcome {
    Created,
    ListNotFound,
}

#[derive(Debug, PartialEq, Eq)]
pub enum DeleteTaskOutcome {
    Deleted,
    NotFound,
}

pub trait TaskRepository {
    /// Salva a tarefa somente se a lista existir no momento da gravação.
    async fn save(&self, task: &Task) -> Result<SaveTaskOutcome, TaskRepositoryError>;

    /// Consulta lista e tarefas no mesmo snapshot: None indica lista inexistente.
    /// Retorna até limit + 1 tarefas; uma página vazia de lista existente é Some(vec![]).
    async fn find_by_list(
        &self,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Option<Vec<Task>>, TaskRepositoryError>;

    async fn update(
        &self,
        id: TaskId,
        name: &TaskName,
        description: Option<&TaskDescription>,
    ) -> Result<Option<Task>, TaskRepositoryError>;

    async fn delete(&self, id: TaskId) -> Result<DeleteTaskOutcome, TaskRepositoryError>;
}
```

Na listagem por lista, None indica que a lista não existe. Some com um vetor vazio indica que existe, mas não há itens para devolver naquela página.

## 2. Implemente criação e listagem

Com o contrato definido, declare os quatro casos de uso. Implemente primeiro a criação e a listagem, que recebem o identificador da lista.

### Crie a pasta

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/features/task/app/usecases
```

`mkdir -p` prepara `src/features/task/app/usecases` e cria as pastas pais que estiverem faltando.

Atualize `app/mod.rs` para registrar `usecases` e declare os quatro módulos de produção.

### `src/features/task/app/mod.rs`

<!-- file: src/features/task/app/mod.rs -->
```rust
pub mod interfaces;
pub mod usecases;
```

Com o contrato pronto, exponha `usecases` junto de `interfaces` para registrar as operações da aplicação.

### `src/features/task/app/usecases/mod.rs`

```rust
pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod update_task;
```

As quatro declarações registram criação, exclusão, listagem e atualização. A suíte de testes será registrada nesta mesma árvore depois que os casos de uso estiverem implementados.

### `src/features/task/app/usecases/create_task.rs`

<!-- file: src/features/task/app/usecases/create_task.rs -->
```rust
use thiserror::Error;

use crate::features::{
    list::domain::list_id::ListId,
    task::{
        app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository, TaskRepositoryError},
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
    },
};

pub struct CreateTaskCommand {
    pub list_id: ListId,
    pub name: TaskName,
    pub description: Option<TaskDescription>,
}

#[derive(Debug, Error)]
pub enum CreateTaskError {
    #[error("lista não encontrada")]
    ListNotFound,

    #[error("{0}")]
    TaskRepository(TaskRepositoryError),
}

pub struct CreateTask<R> {
    repository: R,
}

impl<R: TaskRepository> CreateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, command: CreateTaskCommand) -> Result<Task, CreateTaskError> {
        let task = Task {
            id: TaskId::new(),
            list_id: command.list_id,
            name: command.name,
            description: command.description,
        };

        match self.repository.save(&task).await? {
            SaveTaskOutcome::Created => Ok(task),
            SaveTaskOutcome::ListNotFound => Err(CreateTaskError::ListNotFound),
        }
    }
}

impl From<TaskRepositoryError> for CreateTaskError {
    fn from(error: TaskRepositoryError) -> Self {
        Self::TaskRepository(error)
    }
}
```

`CreateTaskCommand` leva o ID da lista e os dados já validados. O caso de uso gera o ID da tarefa e interpreta `SaveTaskOutcome` para devolver a entidade criada ou o erro de lista inexistente. Uma falha técnica mantém sua própria categoria.

### `src/features/task/app/usecases/list_tasks.rs`

<!-- file: src/features/task/app/usecases/list_tasks.rs -->
```rust
use crate::{
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::{TaskRepository, TaskRepositoryError},
            domain::task::Task,
        },
    },
    shared::pagination::{Page, Pagination},
};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum ListTasksError {
    #[error("lista não encontrada")]
    ListNotFound,

    #[error("{0}")]
    TaskRepository(TaskRepositoryError),
}

pub struct ListTasks<R> {
    repository: R,
}

impl<R: TaskRepository> ListTasks<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Page<Task>, ListTasksError> {
        let items = self
            .repository
            .find_by_list(list_id, pagination)
            .await?
            .ok_or(ListTasksError::ListNotFound)?;
        Ok(Page::from_fetched(items, pagination))
    }
}

impl From<TaskRepositoryError> for ListTasksError {
    fn from(error: TaskRepositoryError) -> Self {
        Self::TaskRepository(error)
    }
}
```

O caso de uso pede ao repositório as tarefas da lista indicada. `None` vira o erro de lista inexistente e uma coleção, mesmo vazia, passa por `Page::from_fetched` para montar a página.

## 3. Implemente atualização e exclusão

Com a criação e a listagem prontas, implemente as operações que alteram ou removem tarefas.

### `src/features/task/app/usecases/update_task.rs`

<!-- file: src/features/task/app/usecases/update_task.rs -->
```rust
use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, TaskRepositoryError},
    domain::{task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
};

pub struct UpdateTaskCommand {
    pub name: TaskName,
    pub description: Option<TaskDescription>,
}

pub struct UpdateTask<R> {
    repository: R,
}

impl<R: TaskRepository> UpdateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        id: TaskId,
        command: UpdateTaskCommand,
    ) -> Result<Option<Task>, TaskRepositoryError> {
        self.repository
            .update(id, &command.name, command.description.as_ref())
            .await
    }
}
```

O comando leva o nome e a descrição já validados. O caso de uso passa esses campos e o ID da tarefa ao repositório, que devolve a tarefa atualizada ou `None` se o ID não existir.

### `src/features/task/app/usecases/delete_task.rs`

<!-- file: src/features/task/app/usecases/delete_task.rs -->
```rust
use crate::features::task::{
    app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository, TaskRepositoryError},
    domain::task_id::TaskId,
};

pub struct DeleteTask<R> {
    repository: R,
}

impl<R: TaskRepository> DeleteTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: TaskId) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
        self.repository.delete(id).await
    }
}
```

O caso de uso passa o ID ao repositório e deixa o chamador distinguir `Deleted`, `NotFound` e uma falha técnica.

## 4. Declare os módulos de teste

Com os casos de uso implementados, prepare a estrutura dos testes e o repositório em memória antes dos cenários. Ele também permite simular lista ausente e falha técnica.

### Crie a pasta

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/features/task/app/usecases/tests
```

`mkdir -p` prepara `src/features/task/app/usecases/tests` e cria as pastas pais que estiverem faltando.

Atualize `usecases/mod.rs` para incluir os testes e declare os arquivos da suíte em `tests/mod.rs`.

### `src/features/task/app/usecases/mod.rs`

<!-- file: src/features/task/app/usecases/mod.rs -->
```rust
pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod update_task;

#[cfg(test)]
mod tests;
```

Esta versão conserva as quatro operações e inclui `tests` sob `#[cfg(test)]` para o código de teste ficar fora da compilação normal da API.

### `src/features/task/app/usecases/tests/mod.rs`

<!-- file: src/features/task/app/usecases/tests/mod.rs -->
```rust
mod create_task;
mod delete_task;
mod list_tasks;
mod support;
mod update_task;
```

O módulo registra os testes das quatro operações. `support` concentra o repositório em memória e os dados de apoio da suíte.

## 5. Monte o repositório em memória

Com os módulos de teste declarados, escreva o repositório em memória e as funções auxiliares que vão montar os comandos e as tarefas.

### `src/features/task/app/usecases/tests/support.rs`

<!-- file: src/features/task/app/usecases/tests/support.rs -->
```rust
use std::sync::{Arc, Mutex};

use crate::{
    features::{
        list::domain::list_id::ListId,
        task::{
            app::{
                interfaces::task_repository::{
                    DeleteTaskOutcome, SaveTaskOutcome, TaskRepository, TaskRepositoryError,
                },
                usecases::create_task::CreateTaskCommand,
            },
            domain::{
                task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
            },
        },
    },
    shared::pagination::Pagination,
};

#[derive(Clone)]
pub struct InMemoryTaskRepository {
    list_id: ListId,
    pub tasks: Arc<Mutex<Vec<Task>>>,
    pub unavailable: bool,
}

impl InMemoryTaskRepository {
    pub fn new(list_id: ListId) -> Self {
        Self {
            list_id,
            tasks: Arc::new(Mutex::new(Vec::new())),
            unavailable: false,
        }
    }
}

impl TaskRepository for InMemoryTaskRepository {
    async fn save(&self, task: &Task) -> Result<SaveTaskOutcome, TaskRepositoryError> {
        if self.unavailable {
            return Err(TaskRepositoryError::Persistence);
        }
        if task.list_id != self.list_id {
            return Ok(SaveTaskOutcome::ListNotFound);
        }
        self.tasks.lock().unwrap().push(task.clone());
        Ok(SaveTaskOutcome::Created)
    }

    async fn find_by_list(
        &self,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
        if self.unavailable {
            return Err(TaskRepositoryError::Persistence);
        }
        if list_id != self.list_id {
            return Ok(None);
        }
        let mut tasks = self.tasks.lock().unwrap().clone();
        tasks.sort_by_key(|task| (task.name.as_str().to_owned(), task.id.to_string()));
        Ok(Some(
            tasks
                .into_iter()
                .skip(pagination.offset() as usize)
                .take(pagination.fetch_limit() as usize)
                .collect(),
        ))
    }

    async fn update(
        &self,
        id: TaskId,
        name: &TaskName,
        description: Option<&TaskDescription>,
    ) -> Result<Option<Task>, TaskRepositoryError> {
        if self.unavailable {
            return Err(TaskRepositoryError::Persistence);
        }
        let mut tasks = self.tasks.lock().unwrap();
        let Some(task) = tasks.iter_mut().find(|task| task.id == id) else {
            return Ok(None);
        };
        task.name = name.clone();
        task.description = description.cloned();
        Ok(Some(task.clone()))
    }

    async fn delete(&self, id: TaskId) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
        if self.unavailable {
            return Err(TaskRepositoryError::Persistence);
        }
        let mut tasks = self.tasks.lock().unwrap();
        let before = tasks.len();
        tasks.retain(|task| task.id != id);
        Ok(if tasks.len() != before {
            DeleteTaskOutcome::Deleted
        } else {
            DeleteTaskOutcome::NotFound
        })
    }
}

pub fn command(list_id: ListId, name: &str) -> CreateTaskCommand {
    CreateTaskCommand {
        list_id,
        name: TaskName::try_from(name.to_owned()).unwrap(),
        description: Some(TaskDescription::try_from("Descrição".to_owned()).unwrap()),
    }
}

pub fn task(list_id: ListId, name: &str) -> Task {
    let command = command(list_id, name);
    Task {
        id: TaskId::new(),
        list_id,
        name: command.name,
        description: command.description,
    }
}
```

Este arquivo prepara dados e funções de apoio para que os cenários de teste possam se concentrar no resultado da operação.

Quando o teste clona o repositório, o `Arc` compartilha o mesmo vetor com o caso de uso. O `Mutex` dá acesso exclusivo ao vetor enquanto ele está travado. Se `lock()` falhar, `unwrap()` interrompe o teste, porque ele já não pode confiar no repositório de apoio.

## 6. Crie tarefas nos testes

Com o apoio pronto, confira o resultado da criação e a ausência da lista pai.

### `src/features/task/app/usecases/tests/create_task.rs`

<!-- file: src/features/task/app/usecases/tests/create_task.rs -->
```rust
use crate::features::{
    list::domain::list_id::ListId,
    task::app::{
        interfaces::task_repository::TaskRepositoryError,
        usecases::{
            create_task::{CreateTask, CreateTaskError},
            tests::support::{InMemoryTaskRepository, command},
        },
    },
};

#[tokio::test]
async fn creates_and_saves_task_with_description() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let created = CreateTask::new(repository.clone())
        .execute(command(list_id, "Estudar"))
        .await
        .unwrap();
    assert_eq!(created.list_id, list_id);
    assert_eq!(created.name.as_str(), "Estudar");
    assert_eq!(
        created.description.as_ref().map(|value| value.as_str()),
        Some("Descrição")
    );
    let saved = repository.tasks.lock().unwrap();
    assert_eq!(saved.len(), 1);
    assert_eq!(saved[0].id, created.id);
    assert_eq!(saved[0].name, created.name);
    assert_eq!(saved[0].description, created.description);
}

#[tokio::test]
async fn creates_task_without_description() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let mut input = command(list_id, "Estudar");
    input.description = None;
    let created = CreateTask::new(repository.clone())
        .execute(input)
        .await
        .unwrap();
    assert!(created.description.is_none());
    let saved = repository.tasks.lock().unwrap();
    assert_eq!(saved.len(), 1);
    assert_eq!(saved[0].id, created.id);
    assert!(saved[0].description.is_none());
}

#[tokio::test]
async fn missing_list_is_a_business_error_without_saving() {
    let repository = InMemoryTaskRepository::new(ListId::new());
    let result = CreateTask::new(repository.clone())
        .execute(command(ListId::new(), "Estudar"))
        .await;
    assert!(matches!(result, Err(CreateTaskError::ListNotFound)));
    assert!(repository.tasks.lock().unwrap().is_empty());
}

#[tokio::test]
async fn persistence_failure_is_not_reported_as_missing_list() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    repository.unavailable = true;
    let result = CreateTask::new(repository.clone())
        .execute(command(list_id, "Estudar"))
        .await;
    assert!(matches!(
        result,
        Err(CreateTaskError::TaskRepository(
            TaskRepositoryError::Persistence
        ))
    ));
    assert!(repository.tasks.lock().unwrap().is_empty());
}
```

A suíte verifica criação com e sem descrição, além de distinguir lista ausente de falha no repositório. O cenário de lista ausente confere que nenhuma tarefa foi salva.

## 7. Teste a listagem

Depois da criação, teste as páginas, os erros e o resultado para uma lista inexistente.

### `src/features/task/app/usecases/tests/list_tasks.rs`

<!-- file: src/features/task/app/usecases/tests/list_tasks.rs -->
```rust
use crate::{
    features::{
        list::domain::list_id::ListId,
        task::app::{
            interfaces::task_repository::{TaskRepository, TaskRepositoryError},
            usecases::{
                list_tasks::{ListTasks, ListTasksError},
                tests::support::{InMemoryTaskRepository, task},
            },
        },
    },
    shared::pagination::Pagination,
};

#[tokio::test]
async fn existing_list_without_tasks_returns_empty_page() {
    let list_id = ListId::new();
    let page = ListTasks::new(InMemoryTaskRepository::new(list_id))
        .execute(list_id, Pagination::default())
        .await
        .unwrap();
    assert!(page.items.is_empty());
    assert!(!page.has_more);
}

#[tokio::test]
async fn applies_offset_and_detects_next_page() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let mut ids = Vec::new();
    for name in ["A", "B", "C"] {
        let task = task(list_id, name);
        repository.save(&task).await.unwrap();
        ids.push(task.id);
    }
    let page = ListTasks::new(repository)
        .execute(list_id, Pagination::new(1, 1).unwrap())
        .await
        .unwrap();
    assert_eq!(page.items.len(), 1);
    assert_eq!(page.items[0].id, ids[1]);
    assert!(page.has_more);
    assert_eq!(page.pagination.limit(), 1);
    assert_eq!(page.pagination.offset(), 1);
}

#[tokio::test]
async fn missing_list_is_a_business_error() {
    let result = ListTasks::new(InMemoryTaskRepository::new(ListId::new()))
        .execute(ListId::new(), Pagination::default())
        .await;
    assert!(matches!(result, Err(ListTasksError::ListNotFound)));
}

#[tokio::test]
async fn persistence_failure_is_not_reported_as_missing_list() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    repository.unavailable = true;
    let result = ListTasks::new(repository)
        .execute(list_id, Pagination::default())
        .await;
    assert!(matches!(
        result,
        Err(ListTasksError::TaskRepository(
            TaskRepositoryError::Persistence
        ))
    ));
}
```

Os testes verificam que uma lista vazia produz uma página vazia, que o deslocamento e `has_more` funcionam e que lista ausente e falha de persistência produzem erros diferentes.

## 8. Teste a atualização

Com os cenários de leitura prontos, confira a substituição dos campos e o resultado de uma busca sem tarefa.

### `src/features/task/app/usecases/tests/update_task.rs`

<!-- file: src/features/task/app/usecases/tests/update_task.rs -->
```rust
use crate::features::{
    list::domain::list_id::ListId,
    task::{
        app::{
            interfaces::task_repository::{TaskRepository, TaskRepositoryError},
            usecases::{
                tests::support::{InMemoryTaskRepository, task},
                update_task::{UpdateTask, UpdateTaskCommand},
            },
        },
        domain::{task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
    },
};

#[tokio::test]
async fn updates_only_requested_task_and_preserves_identity() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    let other = task(list_id, "Outra");
    repository.save(&original).await.unwrap();
    repository.save(&other).await.unwrap();
    let updated = UpdateTask::new(repository.clone())
        .execute(
            original.id,
            UpdateTaskCommand {
                name: TaskName::try_from("Revisar".to_string()).unwrap(),
                description: Some(TaskDescription::try_from("Nova descrição".to_string()).unwrap()),
            },
        )
        .await
        .unwrap()
        .unwrap();
    assert_eq!(updated.id, original.id);
    assert_eq!(updated.list_id, list_id);
    assert_eq!(updated.name.as_str(), "Revisar");
    assert_eq!(
        updated.description.as_ref().map(|value| value.as_str()),
        Some("Nova descrição")
    );
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 2);
    assert_eq!(stored[0].name, updated.name);
    assert_eq!(stored[0].description, updated.description);
    assert_eq!(stored[1].id, other.id);
    assert_eq!(stored[1].name, other.name);
    assert_eq!(stored[1].description, other.description);
}

#[tokio::test]
async fn removes_previous_description() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    repository.save(&original).await.unwrap();
    let updated = UpdateTask::new(repository.clone())
        .execute(
            original.id,
            UpdateTaskCommand {
                name: original.name.clone(),
                description: None,
            },
        )
        .await
        .unwrap()
        .unwrap();
    assert!(updated.description.is_none());
    assert!(repository.tasks.lock().unwrap()[0].description.is_none());
}

#[tokio::test]
async fn missing_task_returns_none_without_inserting() {
    let repository = InMemoryTaskRepository::new(ListId::new());
    let result = UpdateTask::new(repository.clone())
        .execute(
            TaskId::new(),
            UpdateTaskCommand {
                name: TaskName::try_from("Nome".to_string()).unwrap(),
                description: None,
            },
        )
        .await
        .unwrap();
    assert!(result.is_none());
    assert!(repository.tasks.lock().unwrap().is_empty());
}

#[tokio::test]
async fn propagates_repository_failure_without_changing_task() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    repository.save(&original).await.unwrap();
    repository.unavailable = true;
    let result = UpdateTask::new(repository.clone())
        .execute(
            original.id,
            UpdateTaskCommand {
                name: TaskName::try_from("Novo".to_string()).unwrap(),
                description: None,
            },
        )
        .await;
    assert!(matches!(result, Err(TaskRepositoryError::Persistence)));
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 1);
    assert_eq!(stored[0].name, original.name);
    assert_eq!(stored[0].description, original.description);
}
```

Os testes conferem que o novo conteúdo preserva o ID e o vínculo com a lista, que a descrição pode ser removida e que ausências e falhas não alteram a coleção.

## 9. Teste a exclusão

Depois, confira a exclusão seletiva e a propagação dos erros do repositório.

### `src/features/task/app/usecases/tests/delete_task.rs`

<!-- file: src/features/task/app/usecases/tests/delete_task.rs -->
```rust
use crate::features::{
    list::domain::list_id::ListId,
    task::{
        app::{
            interfaces::task_repository::{DeleteTaskOutcome, TaskRepository, TaskRepositoryError},
            usecases::{
                delete_task::DeleteTask,
                tests::support::{InMemoryTaskRepository, task},
            },
        },
        domain::task_id::TaskId,
    },
};

#[tokio::test]
async fn deletes_only_requested_task_and_repeating_returns_not_found() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let first = task(list_id, "Primeira");
    let other = task(list_id, "Outra");
    repository.save(&first).await.unwrap();
    repository.save(&other).await.unwrap();
    let usecase = DeleteTask::new(repository.clone());
    assert_eq!(
        usecase.execute(first.id).await.unwrap(),
        DeleteTaskOutcome::Deleted
    );
    assert_eq!(
        usecase.execute(first.id).await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 1);
    assert_eq!(stored[0].id, other.id);
}

#[tokio::test]
async fn missing_task_returns_not_found_without_changing_others() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let other = task(list_id, "Outra");
    repository.save(&other).await.unwrap();
    assert_eq!(
        DeleteTask::new(repository.clone())
            .execute(TaskId::new())
            .await
            .unwrap(),
        DeleteTaskOutcome::NotFound
    );
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 1);
    assert_eq!(stored[0].id, other.id);
}

#[tokio::test]
async fn propagates_repository_failure_without_deleting() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    repository.save(&original).await.unwrap();
    repository.unavailable = true;
    let result = DeleteTask::new(repository.clone())
        .execute(original.id)
        .await;
    assert!(matches!(result, Err(TaskRepositoryError::Persistence)));
    assert_eq!(repository.tasks.lock().unwrap()[0].id, original.id);
}
```

Os testes verificam a remoção seletiva, o `NotFound` ao repetir a exclusão ou usar um ID ausente e a preservação das tarefas quando o repositório falha.

## 10. Confira esta versão

Com os arquivos desta aula no lugar, execute os comandos abaixo.

Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.

```bash
cargo fmt --check
```

`--check` pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.

```bash
cargo test
```

O resultado esperado é 48 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.

## 11. Confira os arquivos da aula

Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.

```text
lists-and-tasks/
└── src/
    └── features/
        └── task/
            ├── app/
            │   ├── interfaces/
            │   │   ├── mod.rs
            │   │   └── task_repository.rs
            │   ├── mod.rs
            │   └── usecases/
            │       ├── create_task.rs
            │       ├── delete_task.rs
            │       ├── list_tasks.rs
            │       ├── mod.rs
            │       ├── tests/
            │       │   ├── create_task.rs
            │       │   ├── delete_task.rs
            │       │   ├── list_tasks.rs
            │       │   ├── mod.rs
            │       │   ├── support.rs
            │       │   └── update_task.rs
            │       └── update_task.rs
            └── mod.rs
```

## 12. Confira sua compreensão

Antes de passar ao SQLite, retome os resultados dos casos de uso e a finalidade dos dublês de teste.

Escolha uma alternativa por pergunta. Depois, abra a resposta para conferir seu raciocínio.

### 1. O que CreateTask faz se o repositório devolver SaveTaskOutcome::ListNotFound?

- **A.** Gera um novo ID de lista e tenta gravar de novo
- **B.** Devolve o erro de negócio ListNotFound
- **C.** Devolve Ok com a tarefa que tentou salvar

<details>
<summary>Ver resposta</summary>

**B.** O resultado informa que a lista pai está ausente. O caso de uso devolve um erro de negócio específico.

</details>

### 2. Como ListTasks trata uma lista existente sem tarefas?

- **A.** Devolve uma página vazia com sucesso
- **B.** Devolve o erro ListNotFound
- **C.** Retorna uma tarefa vazia para marcar a página

<details>
<summary>Ver resposta</summary>

**A.** Uma coleção vazia confirma que a lista existe. A ausência da lista é representada por None no contrato.

</details>

### 3. Quais valores UpdateTask deve preservar ao atualizar nome e descrição?

- **A.** O nome anterior e o ID da lista
- **B.** A descrição anterior e o ID da tarefa
- **C.** O ID da tarefa e o vínculo com a lista

<details>
<summary>Ver resposta</summary>

**C.** A atualização só troca os campos mutáveis. O teste confere as duas identidades após a escrita.

</details>
