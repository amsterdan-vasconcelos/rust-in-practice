# 04 — Persistir tarefas com Turso local

[Índice da trilha](../README.md)

Pré-requisito: [Criar tarefas antes de escolher o banco](03-create-usecase.md).

O caso de uso já pede para gravar tarefas. Nesta aula, vamos dar a ele uma implementação que abre um banco Turso local e grava de verdade.

Todos os caminhos e comandos abaixo partem de `api_01`. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.

## Objetivo

- Criar a tabela que vai guardar as tarefas
- Implementar o salvamento no Turso
- Conferir a gravação em um banco isolado nos testes

## 1. Instale o suporte ao banco

```bash
cargo add toasty --git https://github.com/tokio-rs/toasty.git --rev 674e77a4547a353aee67f8635dd2f3f496d267c5 --no-default-features --features turso
mkdir -p src/infra/turso src/features/task/infra/turso
```

O Toasty é a biblioteca pela qual vamos acessar o Turso. `--rev` fixa a revisão usada pelo curso. A opção `--features turso` habilita o driver que roda o banco no próprio programa.

### `Cargo.toml`

<!-- file: Cargo.toml -->
```toml
[package]
name = "tasks-api-01"
version = "0.1.0"
edition = "2024"

[dependencies]
uuid = { version = "1", features = ["v4"] }
toasty = { git = "https://github.com/tokio-rs/toasty.git", rev = "674e77a4547a353aee67f8635dd2f3f496d267c5", default-features = false, features = ["turso"] }

[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt"] }
```

Confira que o Toasty entrou nas dependências da aplicação. O Tokio continua disponível para os testes.

## 2. Declare os módulos da infraestrutura

### `src/main.rs`

<!-- file: src/main.rs -->
```rust
mod features;
mod infra;

fn main() {
    println!("Hello, world!");
}
```

`mod infra;` conecta a infraestrutura comum. O programa de exemplo ainda imprime a mensagem da primeira aula.

### `src/infra/mod.rs`

<!-- file: src/infra/mod.rs -->
```rust
pub mod turso;
```

A infraestrutura compartilhada passa a declarar o módulo `turso`.

### `src/infra/turso/mod.rs`

<!-- file: src/infra/turso/mod.rs -->
```rust
pub mod database;
```

Este é o caminho pelo qual a aplicação vai importar `open_database`.

### `src/features/task/mod.rs`

<!-- file: src/features/task/mod.rs -->
```rust
pub mod app;
pub mod domain;
pub mod infra;
```

A feature ganha o módulo `infra` ao lado de `domain` e `app`.

### `src/features/task/infra/mod.rs`

<!-- file: src/features/task/infra/mod.rs -->
```rust
pub mod turso;
```

A infraestrutura da feature declara a pasta onde ficará o adaptador Turso.

**Arquivo** `src/features/task/infra/turso/mod.rs`

```rust
mod save_task;
mod task_row;
pub mod turso_task_repository;
```

Cada declaração dá um lugar aos arquivos que vamos escrever. `pub mod turso_task_repository;` também deixa o repositório disponível para a montagem dos serviços.

## 3. Crie a tabela e implemente a gravação

### `src/infra/turso/schema.sql`

<!-- file: src/infra/turso/schema.sql -->
```sql
CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    description TEXT
);
```

Cada linha em `tasks` tem um ID, um nome e uma descrição opcional. `PRIMARY KEY` impede a repetição do ID. `NOT NULL` exige ID e nome, enquanto a descrição pode ficar em `NULL` no banco. `IF NOT EXISTS` permite executar a criação ao reabrir a base.

### `src/features/task/infra/turso/task_row.rs`

<!-- file: src/features/task/infra/turso/task_row.rs -->
```rust
#[derive(Debug, toasty::Model)]
#[table = "tasks"]
pub(super) struct TaskRow {
    #[key]
    pub(super) id: String,
    pub(super) name: String,
    pub(super) description: Option<String>,
}
```

`TaskRow` representa uma linha da tabela. `toasty::Model` gera as operações do modelo para o Toasty. `#[table]` indica a tabela e `#[key]` marca o ID como chave. `pub(super)` deixa o módulo pai acessar o modelo e seus campos.

### `src/infra/turso/database.rs`

<!-- file: src/infra/turso/database.rs -->
```rust
use toasty::{Db, sql};

pub async fn open_database(path: &str) -> Result<Db, String> {
    let mut database = Db::builder()
        .models(toasty::models!(crate::*))
        .connect(&format!("turso:{path}"))
        .await
        .map_err(|error| format!("não foi possível abrir o banco {path}: {error}"))?;

    sql::statement(include_str!("schema.sql"))
        .exec(&mut database)
        .await
        .map_err(|error| {
            format!("não foi possível criar a tabela de tarefas em {path}: {error}")
        })?;

    Ok(database)
}
```

`open_database` registra os modelos, abre o banco pelo caminho informado e executa o SQL incluído por `include_str!`. Se abrir o banco ou criar a tabela falhar, a mensagem contém o caminho e a causa original.

### `src/features/task/infra/turso/save_task.rs`

<!-- file: src/features/task/infra/turso/save_task.rs -->
```rust
use toasty::Db;

use crate::features::task::domain::task::Task;

use super::task_row::TaskRow;

pub(super) async fn save_task(database: &Db, task: &Task) -> Result<(), String> {
    let mut database = database.clone();
    let mut insert = TaskRow::create()
        .id(task.id.as_str())
        .name(task.name.as_str());

    if let Some(description) = task.description.as_deref() {
        insert = insert.description(description);
    }

    insert
        .exec(&mut database)
        .await
        .map_err(|_| "não foi possível salvar a tarefa".to_string())?;

    Ok(())
}
```

`TaskRow::create()` monta o INSERT. Quando existe descrição, o código fornece esse texto. Quando ela está ausente, o banco guarda `NULL`. Clonar o `Db` dá outro acesso ao mesmo banco.

### `src/features/task/infra/turso/turso_task_repository.rs`

<!-- file: src/features/task/infra/turso/turso_task_repository.rs -->
```rust
use crate::features::task::{
    app::interfaces::task_repository::TaskRepository, domain::task::Task,
    infra::turso::save_task::save_task,
};

use toasty::Db;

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
}
```

O adaptador guarda o `Db` e implementa a trait da aplicação. Quando recebe `save`, delega a gravação para a função que acabamos de escrever.

## 4. Acrescente e rode os testes

```bash
mkdir -p src/features/task/infra/turso/tests
```

Os testes de persistência vão ficar junto do adaptador, em arquivos por operação.

### `src/features/task/infra/turso/mod.rs`

<!-- file: src/features/task/infra/turso/mod.rs -->
```rust
mod save_task;
mod task_row;
pub mod turso_task_repository;

#[cfg(test)]
mod tests;
```

Carregue o módulo `tests` somente ao compilar os testes.

### `src/features/task/infra/turso/tests/mod.rs`

<!-- file: src/features/task/infra/turso/tests/mod.rs -->
```rust
mod saves;
mod support;
```

Declare os testes de salvamento e o arquivo de apoio.

### `src/features/task/infra/turso/tests/support.rs`

<!-- file: src/features/task/infra/turso/tests/support.rs -->
```rust
use crate::infra::turso::database::open_database;
use toasty::Db;

pub(super) async fn test_database() -> Db {
    open_database(":memory:")
        .await
        .expect("o banco de teste deveria abrir")
}
```

`:memory:` abre um banco em memória para cada cenário.

### `src/features/task/infra/turso/tests/saves.rs`

<!-- file: src/features/task/infra/turso/tests/saves.rs -->
```rust
use crate::features::task::{
    app::interfaces::task_repository::TaskRepository, domain::task::Task,
    infra::turso::turso_task_repository::TursoTaskRepository,
};

use super::support::test_database;
async fn save_and_check(description: Option<String>) {
    let mut database = test_database().await;
    let repository = TursoTaskRepository::new(database.clone());

    let task = Task::new(
        "task-1".to_string(),
        "Estudar Rust".to_string(),
        description,
    )
    .expect("a tarefa deveria ser válida");

    repository
        .save(&task)
        .await
        .expect("a tarefa deveria ser salva");

    let rows = toasty::sql::query("SELECT id, name, description FROM tasks")
        .exec(&mut database)
        .await
        .expect("a consulta deveria funcionar");

    assert_eq!(rows.len(), 1);
    let fields = rows[0].as_record_unwrap();
    assert_eq!(fields[0], toasty::stmt::Value::from(task.id));
    assert_eq!(fields[1], toasty::stmt::Value::from(task.name));
    assert_eq!(fields[2], toasty::stmt::Value::from(task.description));
}

#[tokio::test]
async fn saves_task_with_description() {
    save_and_check(Some("  Ler sobre Rust\nFazer exercícios  ".to_string())).await;
}

#[tokio::test]
async fn saves_task_without_description() {
    save_and_check(None).await;
}

#[tokio::test]
async fn saves_task_with_empty_description() {
    save_and_check(Some(String::new())).await;
}

#[tokio::test]
async fn rejects_duplicate_id() {
    let database = test_database().await;

    let repository = TursoTaskRepository::new(database);

    let task = Task::new("task-1".to_string(), "Estudar Rust".to_string(), None)
        .expect("a tarefa deveria ser válida");

    repository
        .save(&task)
        .await
        .expect("o primeiro salvamento deveria funcionar");

    let result = repository.save(&task).await;

    assert_eq!(result.unwrap_err(), "não foi possível salvar a tarefa");
}
```

Os testes gravam pelo repositório e leem as colunas para conferir descrição preenchida, vazia ou ausente. O último cenário prova que repetir um ID gera erro.

```bash
cargo test
```

O resumo deve mostrar **17 testes aprovados**, incluindo as 4 verificações de gravação no Turso.

## 5. Confira sua árvore de arquivos

Sua árvore de arquivos deve ficar assim.

```text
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

Próxima aula: [Montar os serviços da feature](05-services.md).
