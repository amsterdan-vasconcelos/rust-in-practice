---
title: "Persistir tarefas com Turso local"
description: "O caso de uso já pede para gravar tarefas. Primeiro vamos preparar a abertura do banco Turso. Depois vamos escrever o repositório que recebe esse banco e salva as tarefas."
number: 5
total: 11
canonical: "/api-01/turso"
objectives:
  - "Preparar o banco local e criar a tabela de tarefas"
  - "Implementar o repositório Turso da feature de tarefas"
  - "Conferir a gravação em um banco isolado nos testes"
---

O caso de uso já pede para gravar tarefas. Primeiro vamos preparar a abertura do banco Turso. Depois vamos escrever o repositório que recebe esse banco e salva as tarefas.

Todos os caminhos e comandos abaixo partem de `api_01`. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.

## 1. Instale o suporte ao banco {#1-instale-o-suporte-ao-banco}
```bash title="Terminal"
cargo add toasty --git https://github.com/tokio-rs/toasty.git --rev 674e77a4547a353aee67f8635dd2f3f496d267c5 --no-default-features --features turso
```
O Toasty é a biblioteca pela qual vamos acessar o Turso. `--rev` fixa a revisão usada pelo curso. A opção `--features turso` habilita o driver que roda o banco no próprio programa.
### `Cargo.toml` {#cargo-toml}
```toml title="Cargo.toml"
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

## 2. Prepare o banco compartilhado {#2-declare-os-modulos-da-infraestrutura}
Em `src/infra/turso`, vamos concentrar a função que abre o banco e o SQL que cria a tabela. Comece criando a pasta e ligando os módulos a partir de `main.rs`.
```bash title="Terminal"
mkdir -p src/infra/turso
```
### `src/main.rs` {#src-main-rs}
```rust title="src/main.rs"
mod features;
mod infra;

fn main() {
    println!("Hello, world!");
}
```
`mod infra;` conecta a infraestrutura comum. O programa de exemplo ainda imprime a mensagem da primeira aula.
### `src/infra/mod.rs` {#src-infra-mod-rs}
```rust title="src/infra/mod.rs"
pub mod turso;
```
A infraestrutura compartilhada passa a declarar o módulo `turso`.
### `src/infra/turso/mod.rs` {#src-infra-turso-mod-rs}
```rust title="src/infra/turso/mod.rs"
pub mod database;
```
Este é o caminho pelo qual a aplicação vai importar `open_database`.
### `src/infra/turso/schema.sql` {#src-infra-turso-schema-sql}
```sql title="src/infra/turso/schema.sql"
CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    description TEXT
);
```
Cada linha em `tasks` tem um ID, um nome e uma descrição opcional. `PRIMARY KEY` impede a repetição do ID. `NOT NULL` exige ID e nome, enquanto a descrição pode ficar em `NULL` no banco. `IF NOT EXISTS` permite executar a criação ao reabrir a base.
### `src/infra/turso/database.rs` {#src-infra-turso-database-rs}
```rust title="src/infra/turso/database.rs"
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
`open_database` abre o banco pelo caminho informado e executa o SQL que `include_str!` lê de `schema.sql`. A chamada `toasty::models!(crate::*)` reúne os modelos do Toasty declarados na crate. Vamos adicionar o modelo `TaskRow` no próximo capítulo. Se abrir o banco ou criar a tabela falhar, a mensagem contém o caminho e a causa original.

## 3. Implemente o repositório de tarefas {#3-crie-a-tabela-e-implemente-a-gravacao}
Agora crie `src/features/task/infra/turso`. Nela ficam o modelo da linha, o salvamento e a implementação de `TaskRepository`. O repositório vai receber o banco já aberto pela função do capítulo anterior.
```bash title="Terminal"
mkdir -p src/features/task/infra/turso
```
Declare os módulos da feature antes de escrever a implementação.
### `src/features/task/mod.rs` {#src-features-task-mod-rs}
```rust title="src/features/task/mod.rs"
pub mod app;
pub mod domain;
pub mod infra;
```
A feature ganha o módulo `infra` ao lado de `domain` e `app`.
### `src/features/task/infra/mod.rs` {#src-features-task-infra-mod-rs}
```rust title="src/features/task/infra/mod.rs"
pub mod turso;
```
A infraestrutura da feature declara a pasta onde ficará o adaptador Turso.
### `src/features/task/infra/turso/mod.rs` {#declare-o-modulo-turso-da-feature}
```rust title="src/features/task/infra/turso/mod.rs"
mod save_task;
mod task_row;
pub mod turso_task_repository;
```
Cada declaração dá um lugar aos arquivos que vamos escrever. `pub mod turso_task_repository;` também deixa o repositório disponível para a montagem dos serviços.
### `src/features/task/infra/turso/task_row.rs` {#src-features-task-infra-turso-task-row-rs}
```rust title="src/features/task/infra/turso/task_row.rs"
#[derive(Debug, toasty::Model)]
#[table = "tasks"]
pub struct TaskRow {
    #[key]
    id: String,
    name: String,
    description: Option<String>,
}
```
`TaskRow` representa uma linha da tabela. `toasty::Model` gera as operações do modelo para o Toasty. `#[table]` indica a tabela e `#[key]` marca o ID como chave.
O `pub` permite que módulos irmãos, como `save_task`, importem `TaskRow`. O caminho passa por `mod task_row;`, declarado em `turso`. Os campos ficam privados e o código de gravação usa os métodos que o Toasty gera para montar o INSERT.
### `src/features/task/infra/turso/save_task.rs` {#src-features-task-infra-turso-save-task-rs}
```rust title="src/features/task/infra/turso/save_task.rs"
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
::: glossary
- {glossary clone}
:::
### `src/features/task/infra/turso/turso_task_repository.rs` {#src-features-task-infra-turso-turso-task-repository-rs}
```rust title="src/features/task/infra/turso/turso_task_repository.rs"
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
::: glossary
- {glossary trait}
:::

## 4. Acrescente e rode os testes {#4-acrescente-e-rode-os-testes}
```bash title="Terminal"
mkdir -p src/features/task/infra/turso/tests
```
Os testes de persistência vão ficar junto do adaptador, em arquivos por operação.
### `src/features/task/infra/turso/mod.rs` {#src-features-task-infra-turso-mod-rs}
```rust title="src/features/task/infra/turso/mod.rs"
mod save_task;
mod task_row;
pub mod turso_task_repository;

#[cfg(test)]
mod tests;
```
Carregue o módulo `tests` somente ao compilar os testes.
### `src/features/task/infra/turso/tests/mod.rs` {#src-features-task-infra-turso-tests-mod-rs}
```rust title="src/features/task/infra/turso/tests/mod.rs"
mod saves;
mod support;
```
Declare os testes de salvamento e o arquivo de apoio.
### `src/features/task/infra/turso/tests/support.rs` {#src-features-task-infra-turso-tests-support-rs}
```rust title="src/features/task/infra/turso/tests/support.rs"
use crate::infra::turso::database::open_database;
use toasty::Db;

pub(super) async fn test_database() -> Db {
    open_database(":memory:")
        .await
        .expect("o banco de teste deveria abrir")
}
```
`:memory:` abre um banco em memória para cada cenário.
### `src/features/task/infra/turso/tests/saves.rs` {#src-features-task-infra-turso-tests-saves-rs}
```rust title="src/features/task/infra/turso/tests/saves.rs"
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
```bash title="Terminal"
cargo test
```
O resumo deve mostrar **17 testes aprovados**, incluindo as 4 verificações de gravação no Turso.

## 5. Confira sua árvore de arquivos {#5-confira-sua-arvore-de-arquivos}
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
