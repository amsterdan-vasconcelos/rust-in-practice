---
title: "Criar tarefas antes de escolher o banco"
description: "Vamos escrever a operação que cria uma tarefa e pede para salvá-la. Primeiro vamos montar a operação. Depois, vamos testá-la com um repositório em memória."
number: 4
total: 11
canonical: "/api-01/create-usecase"
objectives:
  - "Gerar um identificador ao criar a tarefa"
  - "Montar o caso de uso que usa a trait TaskRepository"
  - "Testar criação, entradas inválidas e falha de gravação"
---

Vamos escrever a operação que cria uma tarefa e pede para salvá-la. Primeiro vamos montar a operação. Depois, vamos testá-la com um repositório em memória.

Todos os caminhos e comandos abaixo partem de `api_01`. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.

## 1. Prepare o identificador {#1-prepare-o-identificador}
```bash title="Terminal"
cargo add uuid@1 --features v4
mkdir -p src/features/task/app/usecases
```
A biblioteca `uuid` fornece `Uuid::new_v4()`, que vai gerar o identificador da tarefa. A pasta `usecases` será onde escrevemos essa operação.

## 2. Crie o caso de uso {#2-crie-o-caso-de-uso}
### `src/features/task/app/mod.rs` {#src-features-task-app-mod-rs}
```rust title="src/features/task/app/mod.rs"
pub mod interfaces;
pub mod usecases;
```
Agora os módulos da aplicação incluem tanto o contrato quanto o caso de uso.
```rust title="src/features/task/app/usecases/mod.rs"
pub mod create_task;
```
Este módulo declara o arquivo `create_task.rs`, onde vamos escrever o caso de uso.
```rust title="src/features/task/app/usecases/create_task.rs"
use uuid::Uuid;

use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};

pub struct CreateTask<R> {
    repository: R,
}

impl<R: TaskRepository> CreateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, name: String, description: Option<String>) -> Result<Task, String> {
        let id = Uuid::new_v4().to_string();

        let task = Task::new(id, name, description)?;

        self.repository.save(&task).await?;

        Ok(task)
    }
}
```
Em `CreateTask<R>`, `R` é o tipo de repositório escolhido quando chamamos `new`. A restrição `R: TaskRepository` garante que o tipo sabe salvar a tarefa.
Em `execute`, geramos o identificador, chamamos `Task::new` e pedimos ao repositório que grave a tarefa. O primeiro `?` devolve um erro de validação. O `?` depois de `.await` devolve uma falha de gravação. Só chegamos a `Ok(task)` quando as duas etapas dão certo.
::: glossary
- {glossary generics}
- {glossary result}
- {glossary question_mark}
- {glossary async}
:::

## 3. Acrescente e rode os testes {#3-acrescente-e-rode-os-testes}
```bash title="Terminal"
cargo add tokio@1 --dev --features macros,rt
```
Vamos executar funções de teste assíncronas. `--dev` registra o Tokio entre as dependências dos testes. `macros` fornece `#[tokio::test]` e `rt` habilita o runtime que executa essas funções.
### `Cargo.toml` {#cargo-toml}
```toml title="Cargo.toml"
[package]
name = "tasks-api-01"
version = "0.1.0"
edition = "2024"

[dependencies]
uuid = { version = "1", features = ["v4"] }

[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt"] }
```
Confira as seções do manifesto. A aplicação usa `uuid` e os testes usam também o Tokio.
### `src/features/task/app/usecases/mod.rs` {#src-features-task-app-usecases-mod-rs}
```rust title="src/features/task/app/usecases/mod.rs"
pub mod create_task;

#[cfg(test)]
mod test_repository;
```
`#[cfg(test)]` carrega o repositório em memória quando compilamos os testes.
::: glossary
- {glossary cfg_test}
:::
### `src/features/task/app/usecases/test_repository.rs` {#src-features-task-app-usecases-test-repository-rs}
```rust title="src/features/task/app/usecases/test_repository.rs"
use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};
use std::sync::Mutex;
#[derive(Default)]
pub struct InMemoryTaskRepository {
    pub(super) tasks: Mutex<Vec<Task>>,
    pub(super) fail_on_save: bool,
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
}
```
Este repositório guarda tarefas em um vetor. Já vimos `Clone` na entidade: aqui, `task.clone()` coloca uma cópia no vetor mesmo que `save` tenha recebido só uma referência. O `Mutex` permite alterar o vetor por meio de `&self` enquanto o método mantém a trava. O campo `fail_on_save` ajuda a simular um erro de gravação.
::: glossary
- {glossary clone}
- {glossary as_ref}
- {glossary mutex}
:::
### `src/features/task/app/usecases/create_task.rs` {#src-features-task-app-usecases-create-task-rs}
```rust title="src/features/task/app/usecases/create_task.rs"
use uuid::Uuid;

use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};

pub struct CreateTask<R> {
    repository: R,
}

impl<R: TaskRepository> CreateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, name: String, description: Option<String>) -> Result<Task, String> {
        let id = Uuid::new_v4().to_string();

        let task = Task::new(id, name, description)?;

        self.repository.save(&task).await?;

        Ok(task)
    }
}

#[cfg(test)]
mod tests {
    use super::super::test_repository::InMemoryTaskRepository;
    use super::*;

    #[tokio::test]
    async fn creates_and_saves_a_valid_task() {
        let repository = InMemoryTaskRepository::default();
        let usecase = CreateTask::new(repository);

        let task = usecase
            .execute(
                "  Estudar Rust  ".to_string(),
                Some("Ler sobre ownership".to_string()),
            )
            .await
            .expect("a tarefa deveria ser criada");

        Uuid::parse_str(&task.id).expect("o identificador deveria ser um UUID válido");

        assert_eq!(task.name, "Estudar Rust");
        assert_eq!(task.description, Some("Ler sobre ownership".to_string()));

        let saved_tasks = usecase.repository.tasks.lock().unwrap();

        assert_eq!(saved_tasks.len(), 1);
        assert_eq!(saved_tasks[0].id, task.id);
        assert_eq!(saved_tasks[0].name, task.name);
        assert_eq!(saved_tasks[0].description, task.description);
    }

    #[tokio::test]
    async fn rejects_invalid_name_without_saving() {
        let repository = InMemoryTaskRepository::default();
        let usecase = CreateTask::new(repository);

        let result = usecase.execute("   ".to_string(), None).await;

        assert!(result.is_err());
        assert!(usecase.repository.tasks.lock().unwrap().is_empty());
    }

    #[tokio::test]
    async fn rejects_invalid_description_without_saving() {
        let repository = InMemoryTaskRepository::default();
        let usecase = CreateTask::new(repository);

        let result = usecase
            .execute("Estudar Rust".to_string(), Some("a".repeat(5_001)))
            .await;

        assert!(result.is_err());
        assert!(usecase.repository.tasks.lock().unwrap().is_empty());
    }

    #[tokio::test]
    async fn returns_repository_failure() {
        let repository = InMemoryTaskRepository {
            fail_on_save: true,
            ..Default::default()
        };

        let usecase = CreateTask::new(repository);

        let result = usecase.execute("Estudar Rust".to_string(), None).await;

        assert_eq!(result.unwrap_err(), "falha simulada ao salvar a tarefa");

        assert!(usecase.repository.tasks.lock().unwrap().is_empty());
    }
}
```
Os quatro testes novos conferem a tarefa salva, a rejeição de nomes e descrições inválidos e a mensagem devolvida quando a gravação falha.
```bash title="Terminal"
cargo test
```
Procure **13 testes aprovados**. Os 9 primeiros continuam conferindo o domínio. Os 4 novos exercitam a criação.

## 4. Confira sua árvore de arquivos {#4-confira-sua-arvore-de-arquivos}
Sua árvore de arquivos deve ficar assim.
```text title="Exemplo"
learn-apis-axum/
└── api_01/
    ├── Cargo.lock
    ├── Cargo.toml
    ├── src/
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
    │   │       └── mod.rs
    │   └── main.rs
    └── target/
```
