---
title: "Montar os serviços da feature"
description: "O caso de uso e o repositório já existem. Vamos juntar os dois em um serviço que a camada HTTP poderá receber na próxima aula."
number: 6
total: 11
canonical: "/api-01/services"
objectives:
  - "Montar o caso de uso com TursoTaskRepository"
  - "Entender por que a montagem pode ser síncrona"
  - "Verificar que a tarefa criada pelo serviço chega ao banco"
---

O caso de uso e o repositório já existem. Vamos juntar os dois em um serviço que a camada HTTP poderá receber na próxima aula.

Todos os caminhos e comandos abaixo partem de `api_01`. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.

## 1. Monte o serviço de tarefas {#1-monte-o-servico-de-tarefas}
### `src/features/task/infra/mod.rs` {#src-features-task-infra-mod-rs}
```rust title="src/features/task/infra/mod.rs"
pub mod services;
pub mod turso;
```
O `pub mod services;` permite importar o grupo de serviços a partir de outra parte da API.
```rust title="src/features/task/infra/services.rs"
use toasty::Db;

use crate::features::task::{
    app::usecases::create_task::CreateTask,
    infra::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
}
impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository),
        }
    }
}
```
`TaskServices::new` recebe o banco aberto, cria o repositório do Turso e o entrega a `CreateTask::new`. Por isso o campo tem o tipo `CreateTask<TursoTaskRepository>`.
O construtor monta valores. A gravação assíncrona continua em `execute`, quando chamarmos o caso de uso.
::: glossary
- {glossary generics}
- {glossary async}
:::

## 2. Acrescente e rode os testes {#2-acrescente-e-rode-os-testes}
### `src/features/task/infra/services.rs` {#src-features-task-infra-services-rs}
```rust title="src/features/task/infra/services.rs"
use toasty::Db;

use crate::features::task::{
    app::usecases::create_task::CreateTask,
    infra::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
}
impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository),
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
O teste passa um banco em memória ao serviço, chama `create.execute` e consulta a tabela pelo ID retornado. Assim, ele verifica se o caso de uso e o repositório foram conectados corretamente.
```bash title="Terminal"
cargo test
```
A suíte agora tem **18 testes aprovados**. O novo teste verifica a montagem do serviço com o banco.

## 3. Confira sua árvore de arquivos {#3-confira-sua-arvore-de-arquivos}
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
    │   │       ├── infra/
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
