# 04 — Persistir tarefas com Turso local

[Índice da trilha](../README.md)

Pré-requisito: [Criar tarefas antes de escolher o banco](03-create-usecase.md).

## Objetivo

- Criar o esquema SQL
- Implementar save no adaptador
- Testar persistência real e NULL

## Construção

Somente agora escolhemos a tecnologia de persistência. Turso é usado localmente, dentro do processo. Não há conta, URL remota, token ou CLI de banco para instalar.

```bash
cargo add toasty --git https://github.com/tokio-rs/toasty.git --rev 674e77a4547a353aee67f8635dd2f3f496d267c5 --no-default-features --features turso
mkdir -p src/infra/turso
mkdir -p src/features/task/infra/turso
```

A infraestrutura geral abre o banco e executa o esquema inicial. A infraestrutura da feature implementa o contrato e conhece o SQL de tarefas. O `main` ainda não inicia servidor: os testes exercitam a implementação real.

`CREATE TABLE IF NOT EXISTS` permite abrir um banco novo ou já inicializado; não implementa migrações versionadas. `id` é chave primária e não pode ser NULL. `description` pode ser NULL. Os limites de texto do domínio não são CHECK constraints no SQL desta etapa.

O adaptador recebe `toasty::Db`. O Toasty gerencia as conexões e gera o INSERT a partir de `TaskRow::create()`. `TaskRow` pertence à infraestrutura e mapeia para a tabela `tasks`. O campo opcional da descrição grava NULL quando ausente. Se abrir o banco ou criar a tabela falhar, `open_database` devolve uma `String` com a etapa, o caminho e a mensagem original do erro. As operações do repositório usam mensagens fixas.

Os testes de gravação ficam em tests/saves.rs, declarados em tests/mod.rs; support.rs apenas abre o banco para cada cenário. Os quatro testes novos usam um banco real `:memory:` independente por teste. Eles verificam descrição preenchida, ausente, vazia e ID duplicado. Não usam o arquivo de banco da aplicação.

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
toasty = { git = "https://github.com/tokio-rs/toasty.git", rev = "674e77a4547a353aee67f8635dd2f3f496d267c5", default-features = false, features = ["turso"] }

[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt"] }
```

### [src/features/task/infra/mod.rs](../../src/features/task/infra/mod.rs)

<!-- file: src/features/task/infra/mod.rs -->
```rust
pub mod turso;
```

### [Modelagem da tabela tasks](../../src/features/task/infra/turso/task_row.rs)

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

### [src/features/task/infra/turso/mod.rs](../../src/features/task/infra/turso/mod.rs)

<!-- file: src/features/task/infra/turso/mod.rs -->
```rust
mod save_task;
mod task_row;
pub mod turso_task_repository;

#[cfg(test)]
mod tests;
```

### [src/features/task/infra/turso/save_task.rs](../../src/features/task/infra/turso/save_task.rs)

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

### [src/features/task/infra/turso/tests/mod.rs](../../src/features/task/infra/turso/tests/mod.rs)

<!-- file: src/features/task/infra/turso/tests/mod.rs -->
```rust
mod saves;
mod support;
```

### [src/features/task/infra/turso/tests/saves.rs](../../src/features/task/infra/turso/tests/saves.rs)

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

### [src/features/task/infra/turso/tests/support.rs](../../src/features/task/infra/turso/tests/support.rs)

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

### [src/features/task/infra/turso/turso_task_repository.rs](../../src/features/task/infra/turso/turso_task_repository.rs)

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

### [src/features/task/mod.rs](../../src/features/task/mod.rs)

<!-- file: src/features/task/mod.rs -->
```rust
pub mod app;
pub mod domain;
pub mod infra;
```

### [src/infra/mod.rs](../../src/infra/mod.rs)

<!-- file: src/infra/mod.rs -->
```rust
pub mod turso;
```

### [src/infra/turso/database.rs](../../src/infra/turso/database.rs)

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

### [src/infra/turso/mod.rs](../../src/infra/turso/mod.rs)

<!-- file: src/infra/turso/mod.rs -->
```rust
pub mod database;
```

### [src/infra/turso/schema.sql](../../src/infra/turso/schema.sql)

<!-- file: src/infra/turso/schema.sql -->
```sql
CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    description TEXT
);
```

### [src/main.rs](../../src/main.rs)

<!-- file: src/main.rs -->
```rust
mod features;
mod infra;

fn main() {
    println!("Hello, world!");
}
```

## Verificar antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **17 testes passando**. Uma execução com zero testes não comprova esta etapa. Confira as declarações de módulos e os blocos `#[cfg(test)]`.

Próxima aula: [Montar os serviços da feature](05-services.md).
