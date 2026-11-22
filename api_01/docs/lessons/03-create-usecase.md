# 03 — Criar tarefas antes de escolher o banco

[Índice da trilha](../README.md)

Pré-requisito: [O contrato de persistência](02-repository-contract.md).

## Objetivo

- Gerar o identificador como texto
- Injetar um repositório genérico
- Testar sucesso, validação e falha

## Construção

O caso de uso gera um UUID, transforma-o em `String`, constrói uma tarefa válida e solicita o salvamento. Primeiro provamos esse comportamento sem banco real.

```bash
cargo add uuid@1 --features v4
cargo add tokio@1 --dev --features macros,rt
mkdir -p src/features/task/app/usecases
```

UUID entra agora porque precisamos gerar IDs. Tokio entra somente em desenvolvimento para executar os testes async. Não adicionamos Axum ou Turso.

`CreateTask<R>` guarda um repositório de tipo `R`. A restrição `R: TaskRepository` permite chamar os métodos do contrato. `Task::new(...)?` impede que dados inválidos sejam enviados ao repositório; `save(...).await?` devolve uma falha de persistência. O caso de uso só entrega a tarefa quando o salvamento foi bem-sucedido.

O repositório em memória existe somente nos testes. `Mutex<Vec<Task>>` permite alterar o vetor através de `&self`; a trava termina quando o guard sai de escopo. Não há `.await` enquanto essa trava é mantida no método fake. Um indicador permite simular a falha, sem banco nem mock library.

Os quatro testes novos verificam criação, nome inválido, descrição inválida e propagação da mensagem de falha. Os arquivos já usam a inicialização aceita pelo Clippy; a sintaxe `..Default::default()` será retomada na aula de revisão.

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
uuid = { version = "1", features = ["v4"] }

[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt"] }
```

### [src/features/task/app/mod.rs](../../src/features/task/app/mod.rs)

<!-- file: src/features/task/app/mod.rs -->
```rust
pub mod interfaces;
pub mod usecases;
```

### [src/features/task/app/usecases/create_task.rs](../../src/features/task/app/usecases/create_task.rs)

<!-- file: src/features/task/app/usecases/create_task.rs -->
```rust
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

### [src/features/task/app/usecases/mod.rs](../../src/features/task/app/usecases/mod.rs)

<!-- file: src/features/task/app/usecases/mod.rs -->
```rust
pub mod create_task;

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

## Verificar antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **13 testes passando**. Uma execução com zero testes não comprova esta etapa. Confira as declarações de módulos e os blocos `#[cfg(test)]`.

Próxima aula: [Persistir tarefas com Turso local](04-turso.md).
