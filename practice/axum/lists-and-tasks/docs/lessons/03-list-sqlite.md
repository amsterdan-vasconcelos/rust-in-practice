# 07 — Persistência de listas com SQLite e SQLx

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Abrir o banco somente na borda
- Mapear textos para tipos do domínio
- Verificar gravação, consulta, isolamento e índices

## Construção e decisões

Os domínios e os casos de uso de listas e tarefas já foram testados. Prepare agora as quatro migrações, a conexão e as verificações globais. Em seguida, implemente e teste o repositório de listas.

## 1. Adicione SQLx e SQLite

Agora as listas precisam sobreviver ao fim do programa. O SQLite guarda os dados em um arquivo local e o SQLx executa as instruções SQL a partir do Rust. Declare o SQLx no manifesto. O Cargo baixa e compila a dependência quando você rodar `cargo test`.

### `Cargo.toml`

<!-- file: Cargo.toml -->
```toml
[package]
name = "lists-and-tasks"
version = "0.1.0"
edition = "2024"

[dependencies]
sqlx = { version = "0.9.1", default-features = false, features = ["runtime-tokio", "sqlite", "derive"] }
thiserror = "2"
uuid = { version = "1", features = ["v4"] }


[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt"] }
```

`default-features = false` desliga os recursos opcionais padrão do SQLx. `runtime-tokio` integra o driver ao runtime assíncrono, `sqlite` habilita o banco local e `derive` disponibiliza `#[derive(sqlx::FromRow)]` para mapear os resultados das consultas.

## 2. Declare os módulos globais do banco

A conexão e as migrações serão usadas pelas duas features. Comece pela estrutura de `src/infra/database/sqlite`.

### Crie a pasta

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/infra/database/sqlite/migrations
```

`mkdir -p` prepara `src/infra/database/sqlite/migrations` e cria as pastas pais que estiverem faltando.

Declare `infra` no `main.rs` e siga até os módulos `connection` e `error`.

### `src/main.rs`

<!-- file: src/main.rs -->
```rust
mod features;
mod infra;
mod shared;

fn main() {}
```

O novo `mod infra;` liga o código que abre o banco aos módulos da raiz. O ponto de entrada continua vazio até a aula de HTTP.

### `src/infra/mod.rs`

<!-- file: src/infra/mod.rs -->
```rust
pub mod database;
```

O módulo `database` abriga a infraestrutura de banco compartilhada pelas features.

### `src/infra/database/mod.rs`

<!-- file: src/infra/database/mod.rs -->
```rust
pub mod sqlite;
```

A declaração `sqlite` identifica a implementação de banco escolhida para este projeto.

### `src/infra/database/sqlite/mod.rs`

```rust
pub mod connection;
pub mod error;
```

`connection` expõe a abertura do banco. `error` expõe a função que classifica erros do driver para os repositórios.

## 3. Crie o esquema de listas e tarefas

Com os módulos declarados, escreva primeiro o esquema de listas e depois o de tarefas. Cada índice entra depois da tabela que ele organiza.

### `src/infra/database/sqlite/migrations/0001_create_lists.sql`

<!-- file: src/infra/database/sqlite/migrations/0001_create_lists.sql -->
```sql
CREATE TABLE IF NOT EXISTS lists (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL
);
```

A tabela de listas guarda o UUID como texto e exige que o nome esteja presente.

### `src/infra/database/sqlite/migrations/0002_index_lists.sql`

<!-- file: src/infra/database/sqlite/migrations/0002_index_lists.sql -->
```sql
CREATE INDEX IF NOT EXISTS lists_name_id_idx ON lists(name, id);
```

O índice acompanha os campos usados para filtrar ou ordenar a página.

### `src/infra/database/sqlite/migrations/0003_create_tasks.sql`

<!-- file: src/infra/database/sqlite/migrations/0003_create_tasks.sql -->
```sql
CREATE TABLE IF NOT EXISTS tasks (
 id TEXT PRIMARY KEY NOT NULL,
 list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
 name TEXT NOT NULL,
 description TEXT
);
```

Cada tarefa guarda a chave da lista em list_id. A restrição impede referências a listas inexistentes.

### `src/infra/database/sqlite/migrations/0004_index_tasks.sql`

<!-- file: src/infra/database/sqlite/migrations/0004_index_tasks.sql -->
```sql
CREATE INDEX IF NOT EXISTS tasks_list_name_id_idx ON tasks(list_id, name, id);
```

O índice acompanha os campos usados para filtrar ou ordenar a página.

## 4. Abra o banco e classifique os erros

Com as quatro migrações disponíveis, abra o banco, aplique o esquema na ordem dos arquivos e classifique as falhas do SQLite.

### `src/infra/database/sqlite/connection.rs`

<!-- file: src/infra/database/sqlite/connection.rs -->
```rust
use sqlx::{
    SqlitePool,
    sqlite::{SqliteConnectOptions, SqlitePoolOptions},
};

pub async fn open_database(path: &str) -> Result<SqlitePool, sqlx::Error> {
    let options = SqliteConnectOptions::new()
        .filename(path)
        .in_memory(path == ":memory:")
        .create_if_missing(true)
        .foreign_keys(true);

    let database = SqlitePoolOptions::new()
        .max_connections(1)
        .idle_timeout(None)
        .max_lifetime(None)
        .connect_with(options)
        .await?;

    let mut transaction = database.begin().await?;

    for statement in [
        include_str!("migrations/0001_create_lists.sql"),
        include_str!("migrations/0002_index_lists.sql"),
        include_str!("migrations/0003_create_tasks.sql"),
        include_str!("migrations/0004_index_tasks.sql"),
    ] {
        sqlx::query(statement).execute(&mut *transaction).await?;
    }

    transaction.commit().await?;

    Ok(database)
}
```

`open_database` prepara o banco e devolve um `SqlitePool` para os serviços compartilharem.

1. **Escolha o banco.** `filename(path)` recebe o caminho do arquivo. O servidor abre `todo.db` e `create_if_missing(true)` permite criá-lo na primeira execução. O caminho especial `:memory:` abre um banco temporário para cada teste.
2. **Configure as chaves estrangeiras.** `foreign_keys(true)` faz o SQLx ativar essa regra em cada conexão que abrir. A regra vincula cada tarefa a uma lista existente e excluir as tarefas quando a lista for removida.
3. **Compartilhe a conexão pelo pool.** `SqlitePool` empresta uma conexão às operações e a recebe de volta quando elas terminam. Aqui, `max_connections(1)` basta para executar as consultas em sequência. `idle_timeout(None)` e `max_lifetime(None)` mantêm essa conexão aberta entre as chamadas. Nos testes, fechar a conexão descartaria o banco em memória.
4. **Aplique o esquema em uma transação.** `include_str!` incorpora o conteúdo de cada arquivo ao binário. O `for` executa os quatro scripts, criando cada tabela antes do índice correspondente. `commit()` confirma os comandos juntos. Se um comando falhar, `?` devolve o erro e o SQLx desfaz as alterações da transação. `IF NOT EXISTS` permite reaplicar o esquema e preservar o que já existe.

### `src/infra/database/sqlite/error.rs`

<!-- file: src/infra/database/sqlite/error.rs -->
```rust
pub enum QueryFailure {
    Busy,
    Constraint,
    Persistence,
}

pub fn classify(error: &sqlx::Error) -> QueryFailure {
    match error {
        sqlx::Error::PoolTimedOut => QueryFailure::Busy,
        sqlx::Error::Database(source) => {
            // Os oito bits inferiores identificam o código primário do SQLite.
            let primary_code = source
                .code()
                .and_then(|code| code.parse::<u32>().ok())
                .map(|code| code & 0xff);
            match primary_code {
                Some(5 | 6) => QueryFailure::Busy, // SQLITE_BUSY | SQLITE_LOCKED
                Some(19) => QueryFailure::Constraint, // SQLITE_CONSTRAINT
                _ => QueryFailure::Persistence,
            }
        }
        _ => QueryFailure::Persistence,
    }
}
```

Imagine que um `INSERT` tente repetir um ID de lista. O SQLite rejeita a gravação porque `id` é a chave primária. `classify` traduz a falha em uma categoria que o repositório entende.

1. **Identifique o tipo de falha.** `PoolTimedOut` indica que nenhuma conexão ficou disponível a tempo. Já `sqlx::Error::Database` traz o erro devolvido pelo SQLite.
2. **Leia o código primário.** `code()` devolve o código como texto, se houver um. `parse::<u32>().ok()` tenta interpretá-lo como número, e `& 0xff` conserva os oito bits inferiores. Assim, um código detalhado de chave primária ou estrangeira ainda é reconhecido como uma violação de restrição.
3. **Classifique o erro.** `5` ou `6` indica que o banco está ocupado ou bloqueado. `19` indica uma restrição violada. Os demais casos viram `Persistence`. Os adaptadores usam essas categorias para devolver seus próprios tipos de erro.

## 5. Prepare os testes do banco global

Com a conexão pronta, prepare bancos descartáveis para testar a inicialização em disco.

```bash
mkdir -p src/infra/database/sqlite/tests
```

A pasta guarda os cenários de migração e de integridade.

### `src/infra/database/sqlite/mod.rs`

<!-- file: src/infra/database/sqlite/mod.rs -->
```rust
pub mod connection;
pub mod error;

#[cfg(test)]
mod tests;
```

Acrescente `mod tests;` após os módulos públicos. O atributo carrega a suíte apenas em testes.

### `src/infra/database/sqlite/tests/mod.rs`

<!-- file: src/infra/database/sqlite/tests/mod.rs -->
```rust
mod foreign_keys;
mod migrations;
mod support;
```

Declare os módulos de migração e chaves estrangeiras junto do apoio.

### `src/infra/database/sqlite/tests/support.rs`

<!-- file: src/infra/database/sqlite/tests/support.rs -->
```rust
use std::path::PathBuf;

use uuid::Uuid;

pub struct TemporaryDatabase {
    directory: PathBuf,
}

impl TemporaryDatabase {
    pub fn new() -> Self {
        let directory =
            std::env::temp_dir().join(format!("lists-and-tasks-test-{}", Uuid::new_v4()));
        std::fs::create_dir(&directory).expect("a pasta temporária deveria ser criada");
        Self { directory }
    }

    pub fn path(&self) -> String {
        self.directory
            .join("test.db")
            .to_str()
            .expect("o caminho deveria conter texto válido")
            .to_owned()
    }
}

impl Drop for TemporaryDatabase {
    fn drop(&mut self) {
        // Limpeza também ao encerrar um teste com panic, sem provocar um segundo panic.
        let _ = std::fs::remove_dir_all(&self.directory);
    }
}
```

`TemporaryDatabase::new()` cria um diretório temporário com nome único. `path()` retorna o caminho do banco de teste. A implementação de `Drop` tenta apagar o diretório quando o valor sai de escopo.

## 6. Teste migração e integridade

Com os arquivos temporários preparados, confira que a abertura preserva os dados e configura as chaves estrangeiras em cada conexão.

### `src/infra/database/sqlite/tests/migrations.rs`

<!-- file: src/infra/database/sqlite/tests/migrations.rs -->
```rust
use sqlx::{Connection, SqliteConnection, sqlite::SqliteConnectOptions};
use uuid::Uuid;

use crate::infra::database::sqlite::{
    connection::open_database, tests::support::TemporaryDatabase,
};

#[tokio::test]
async fn initializes_legacy_database_without_losing_existing_lists() {
    let temporary = TemporaryDatabase::new();
    let path = temporary.path();
    let list_id = Uuid::new_v4().to_string();
    {
        let options = SqliteConnectOptions::new()
            .filename(&path)
            .create_if_missing(true);
        let mut connection = SqliteConnection::connect_with(&options).await.unwrap();
        sqlx::query(include_str!("../migrations/0001_create_lists.sql"))
            .execute(&mut connection)
            .await
            .unwrap();
        sqlx::query("INSERT INTO lists (id, name) VALUES (?1, ?2)")
            .bind(list_id.as_str())
            .bind("Já existente")
            .execute(&mut connection)
            .await
            .unwrap();
        connection.close().await.unwrap();
    }

    let database = open_database(&path)
        .await
        .expect("o banco antigo deveria ser inicializado");
    let rows: Vec<(String, String)> = sqlx::query_as("SELECT id, name FROM lists")
        .fetch_all(&database)
        .await
        .unwrap();
    assert_eq!(rows, vec![(list_id.clone(), "Já existente".to_owned())]);

    sqlx::query("INSERT INTO tasks (id, list_id, name, description) VALUES (?1, ?2, ?3, NULL)")
        .bind(Uuid::new_v4().to_string())
        .bind(list_id)
        .bind("Estudar".to_string())
        .execute(&database)
        .await
        .expect("a migração deveria disponibilizar a tabela de tarefas");
    database.close().await;
}

#[tokio::test]
async fn reopening_database_preserves_lists_and_tasks() {
    let temporary = TemporaryDatabase::new();
    let path = temporary.path();
    let list_id = Uuid::new_v4().to_string();
    let task_id = Uuid::new_v4().to_string();
    {
        let database = open_database(&path).await.unwrap();
        sqlx::query("INSERT INTO lists (id, name) VALUES (?1, ?2)")
            .bind(list_id.as_str())
            .bind("Escola")
            .execute(&database)
            .await
            .unwrap();
        sqlx::query("INSERT INTO tasks (id, list_id, name, description) VALUES (?1, ?2, ?3, ?4)")
            .bind(task_id.as_str())
            .bind(list_id.as_str())
            .bind("Estudar")
            .bind("Descrição persistida")
            .execute(&database)
            .await
            .unwrap();
        database.close().await;
    }

    for reopening in 1..=2 {
        let database = open_database(&path)
            .await
            .expect("o banco deveria reabrir sem repetir ou apagar dados");
        let rows: Vec<(String, String, String, String, Option<String>)> = sqlx::query_as(
            "SELECT lists.id, lists.name, tasks.id, tasks.name, tasks.description
             FROM lists JOIN tasks ON tasks.list_id = lists.id",
        )
        .fetch_all(&database)
        .await
        .unwrap();
        assert_eq!(
            rows,
            vec![(
                list_id.clone(),
                "Escola".to_owned(),
                task_id.clone(),
                "Estudar".to_owned(),
                Some("Descrição persistida".to_owned())
            )],
            "reabertura {reopening}"
        );
        database.close().await;
    }
}
```

Um teste começa com um banco que só tem a tabela de listas. O outro reabre um banco completo e confere que a tarefa continua ligada à lista, sem duplicar registros.

### `src/infra/database/sqlite/tests/foreign_keys.rs`

<!-- file: src/infra/database/sqlite/tests/foreign_keys.rs -->
```rust
use uuid::Uuid;

use crate::infra::database::sqlite::{
    connection::open_database,
    error::{QueryFailure, classify},
    tests::support::TemporaryDatabase,
};

#[tokio::test]
async fn each_connection_rejects_tasks_without_an_existing_list() {
    let temporary = TemporaryDatabase::new();
    let path = temporary.path();
    let first = open_database(&path).await.unwrap();
    let second = open_database(&path).await.unwrap();

    for database in [&first, &second] {
        let error = sqlx::query("INSERT INTO tasks (id, list_id, name) VALUES (?1, ?2, ?3)")
            .bind(Uuid::new_v4().to_string())
            .bind(Uuid::new_v4().to_string())
            .bind("Órfã")
            .execute(database)
            .await
            .expect_err("cada conexão deveria aplicar a chave estrangeira");
        assert!(matches!(classify(&error), QueryFailure::Constraint));
    }

    let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM tasks")
        .fetch_one(&first)
        .await
        .unwrap();
    assert_eq!(count, 0);
    first.close().await;
    second.close().await;
}
```

Os dois pools apontam para o mesmo arquivo e emprestam conexões distintas. Cada tentativa de inserir uma tarefa órfã deve falhar, e a contagem final continua valendo zero.

### Rode os testes desta etapa

Na raiz de `lists-and-tasks`, execute o comando.

```bash
cargo test infra::database::sqlite::tests
```

O filtro seleciona os testes deste módulo. Espere **3 testes aprovados**.

## 7. Declare os módulos e prepare os erros do repositório

Com a infraestrutura global do banco pronta, passe para a feature de listas. O diretório `repositories/sqlite` reúne os arquivos que implementam o contrato usando esse banco.

### Crie a pasta

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/features/list/infra/repositories/sqlite
```

`mkdir -p` prepara `src/features/list/infra/repositories/sqlite` e cria as pastas pais que estiverem faltando.

Declare `infra` na feature e siga até os módulos do repositório.

### `src/features/list/mod.rs`

<!-- file: src/features/list/mod.rs -->
```rust
pub mod app;
pub mod domain;
pub mod infra;
```

Além de `app` e `domain`, a feature passa a expor sua infraestrutura, onde o repositório concreto será implementado.

### `src/features/list/infra/mod.rs`

<!-- file: src/features/list/infra/mod.rs -->
```rust
pub mod repositories;
```

A infraestrutura da lista começa com `repositories`. Os serviços e o HTTP serão registrados quando chegarmos a essas etapas.

### `src/features/list/infra/repositories/mod.rs`

<!-- file: src/features/list/infra/repositories/mod.rs -->
```rust
pub mod sqlite;
```

O módulo `sqlite` reúne a implementação de persistência escolhida para listas.

### `src/features/list/infra/repositories/sqlite/mod.rs`

```rust
mod delete_list;
mod error;
mod find_list;
mod find_lists;
mod list_row;
mod save_list;
mod update_list;

pub mod sqlite_list_repository;
```

Os arquivos de SQL, conversão de linhas e erros ficam privados. O módulo público `sqlite_list_repository` expõe o adaptador, e os testes entram depois da implementação do adaptador.

### `src/features/list/infra/repositories/sqlite/error.rs`

<!-- file: src/features/list/infra/repositories/sqlite/error.rs -->
```rust
use crate::{
    features::list::app::interfaces::list_repository::ListRepositoryError,
    infra::database::sqlite::error::{QueryFailure, classify},
};

impl From<sqlx::Error> for ListRepositoryError {
    fn from(error: sqlx::Error) -> Self {
        match classify(&error) {
            QueryFailure::Busy => Self::Busy,
            QueryFailure::Constraint => Self::ConstraintViolation,
            QueryFailure::Persistence => Self::Persistence,
        }
    }
}
```

As chamadas ao SQLx, como `execute(...).await` e `fetch_optional(...).await`, podem devolver um `sqlx::Error`. O operador `?` usa este `From` para converter a falha em `ListRepositoryError` antes de devolvê-la. Crie a conversão antes de escrever as operações.

## 8. Converta as linhas e implemente a criação e as consultas

Com a conversão de erros pronta, implemente `ListRow`, que converte os dados entre o banco e o domínio. Em seguida, escreva o INSERT com parâmetros e use esse modelo nas consultas.

### `src/features/list/infra/repositories/sqlite/list_row.rs`

<!-- file: src/features/list/infra/repositories/sqlite/list_row.rs -->
```rust
use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId, list_name::ListName},
};

#[derive(Debug, sqlx::FromRow)]
pub struct ListRow {
    id: String,
    name: String,
}

impl ListRow {
    pub fn into_list(self) -> Result<List, ListRepositoryError> {
        let id: ListId = self
            .id
            .parse()
            .map_err(|_| ListRepositoryError::Persistence)?;
        let name = ListName::try_from(self.name).map_err(|_| ListRepositoryError::Persistence)?;
        Ok(List { id, name })
    }
}
```

Os campos vêm do banco como texto. A conversão chama os construtores do domínio e pode falhar mesmo quando a consulta SQL foi bem-sucedida.

`#[derive(sqlx::FromRow)]` gera a leitura das colunas pelo nome de cada campo. Por isso `query_as::<_, ListRow>(...)` pode montar uma `ListRow` a partir de `id` e `name`. `Debug` permite inspecionar a linha com `format!("{row:?}")`.

### `src/features/list/infra/repositories/sqlite/save_list.rs`

<!-- file: src/features/list/infra/repositories/sqlite/save_list.rs -->
```rust
use sqlx::SqlitePool;

use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError, domain::list::List,
};

pub async fn save_list(database: &SqlitePool, list: &List) -> Result<(), ListRepositoryError> {
    sqlx::query("INSERT INTO lists (id, name) VALUES (?1, ?2)")
        .bind(list.id.to_string())
        .bind(list.name.as_str())
        .execute(database)
        .await?;
    Ok(())
}
```

O INSERT recebe os valores por parâmetros. Assim, o nome entra como dado em vez de fazer parte do texto SQL.

### `src/features/list/infra/repositories/sqlite/find_list.rs`

<!-- file: src/features/list/infra/repositories/sqlite/find_list.rs -->
```rust
use sqlx::SqlitePool;

use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId},
    infra::repositories::sqlite::list_row::ListRow,
};

pub async fn find_list(
    database: &SqlitePool,
    id: ListId,
) -> Result<Option<List>, ListRepositoryError> {
    let row = sqlx::query_as::<_, ListRow>("SELECT id, name FROM lists WHERE id = ?1")
        .bind(id.to_string())
        .fetch_optional(database)
        .await?;
    row.map(ListRow::into_list).transpose()
}
```

O `WHERE id = ?1` limita a busca ao ID recebido com `bind`. `query_as::<_, ListRow>` usa `FromRow` para obter a struct, e `fetch_optional` devolve `None` quando a lista não existe. `map` tenta converter uma linha presente para o domínio. `transpose()` transforma `Option<Result<...>>` em `Result<Option<...>>`, separando uma busca sem resultado de um erro de conversão.

### `src/features/list/infra/repositories/sqlite/find_lists.rs`

<!-- file: src/features/list/infra/repositories/sqlite/find_lists.rs -->
```rust
use sqlx::SqlitePool;

use crate::{
    features::list::{
        app::interfaces::list_repository::ListRepositoryError, domain::list::List,
        infra::repositories::sqlite::list_row::ListRow,
    },
    shared::pagination::Pagination,
};

pub const SQL: &str = "SELECT id, name FROM lists ORDER BY name, id LIMIT ?1 OFFSET ?2";

pub async fn find_lists(
    database: &SqlitePool,
    pagination: Pagination,
) -> Result<Vec<List>, ListRepositoryError> {
    let rows = sqlx::query_as::<_, ListRow>(SQL)
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .fetch_all(database)
        .await?;
    rows.into_iter().map(ListRow::into_list).collect()
}
```

`query_as` converte cada linha em `ListRow`, e `fetch_all` entrega um vetor. A consulta solicita até `limit + 1` linhas. Ordenar por nome e depois por ID desempata listas com nomes iguais.

## 9. Implemente atualização, exclusão e conecte o contrato

Com a criação e as consultas prontas, implemente a atualização e a exclusão usando a mesma conversão de erros. Por último, conecte essas operações à implementação de `ListRepository`.

### `src/features/list/infra/repositories/sqlite/update_list.rs`

<!-- file: src/features/list/infra/repositories/sqlite/update_list.rs -->
```rust
use sqlx::SqlitePool;

use crate::features::list::{
    app::interfaces::list_repository::{ListRepositoryError, UpdateListOutcome},
    domain::{list_id::ListId, list_name::ListName},
};

pub async fn update_list(
    database: &SqlitePool,
    id: ListId,
    name: &ListName,
) -> Result<UpdateListOutcome, ListRepositoryError> {
    let result = sqlx::query("UPDATE lists SET name = ?1 WHERE id = ?2")
        .bind(name.as_str())
        .bind(id.to_string())
        .execute(database)
        .await?;

    Ok(if result.rows_affected() > 0 {
        UpdateListOutcome::Updated
    } else {
        UpdateListOutcome::NotFound
    })
}
```

Os parâmetros ligam o novo nome a `?1` e o ID a `?2`. Uma linha afetada significa `Updated`. Se o `WHERE` não encontrar o ID, o resultado é `NotFound`.

### `src/features/list/infra/repositories/sqlite/delete_list.rs`

<!-- file: src/features/list/infra/repositories/sqlite/delete_list.rs -->
```rust
use sqlx::SqlitePool;

use crate::features::list::{
    app::interfaces::list_repository::{DeleteListOutcome, ListRepositoryError},
    domain::list_id::ListId,
};

pub async fn delete_list(
    database: &SqlitePool,
    id: ListId,
) -> Result<DeleteListOutcome, ListRepositoryError> {
    let result = sqlx::query("DELETE FROM lists WHERE id = ?1")
        .bind(id.to_string())
        .execute(database)
        .await?;

    Ok(if result.rows_affected() > 0 {
        DeleteListOutcome::Deleted
    } else {
        DeleteListOutcome::NotFound
    })
}
```

No esquema, `tasks.list_id` referencia `lists.id` com `ON DELETE CASCADE`. Ao excluir uma lista, o SQLite exclui também as tarefas que apontam para ela. Vamos exercitar a cascata com tarefas gravadas pelos casos de uso nas próximas aulas. O `DELETE` usa o pool já configurado com `foreign_keys(true)`, por isso a regra vale na conexão que executa a exclusão.

### `src/features/list/infra/repositories/sqlite/sqlite_list_repository.rs`

<!-- file: src/features/list/infra/repositories/sqlite/sqlite_list_repository.rs -->
```rust
use sqlx::SqlitePool;

use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::sqlite::{
            delete_list::delete_list, find_list::find_list, find_lists::find_lists,
            save_list::save_list, update_list::update_list,
        },
    },
    shared::pagination::Pagination,
};

#[derive(Clone)]
pub struct SqliteListRepository {
    database: SqlitePool,
}

impl SqliteListRepository {
    pub fn new(database: SqlitePool) -> Self {
        Self { database }
    }
}

impl ListRepository for SqliteListRepository {
    async fn save(&self, list: &List) -> Result<(), ListRepositoryError> {
        save_list(&self.database, list).await
    }

    async fn find_all(&self, pagination: Pagination) -> Result<Vec<List>, ListRepositoryError> {
        find_lists(&self.database, pagination).await
    }

    async fn find_by_id(&self, id: ListId) -> Result<Option<List>, ListRepositoryError> {
        find_list(&self.database, id).await
    }

    async fn update_name(
        &self,
        id: ListId,
        name: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        update_list(&self.database, id, name).await
    }

    async fn delete(&self, id: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        delete_list(&self.database, id).await
    }
}
```

O adaptador guarda um `SqlitePool` e implementa `ListRepository`. Cada método repassa o banco e os argumentos à operação correspondente, de modo que os casos de uso dependam do contrato.

## 10. Prepare os testes do repositório

Com o repositório ligado ao contrato, monte o banco em memória para os testes do adaptador.

### Crie a pasta

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/features/list/infra/repositories/sqlite/tests
```

`mkdir -p` prepara `src/features/list/infra/repositories/sqlite/tests` e cria as pastas pais que estiverem faltando.

### `src/features/list/infra/repositories/sqlite/mod.rs`

<!-- file: src/features/list/infra/repositories/sqlite/mod.rs -->
```rust
mod delete_list;
mod error;
mod find_list;
mod find_lists;
mod list_row;
mod save_list;
mod update_list;

pub mod sqlite_list_repository;

#[cfg(test)]
mod tests;
```

Acrescente o módulo de testes à versão completa. `#[cfg(test)]` o inclui somente nas compilações de teste.

### `src/features/list/infra/repositories/sqlite/tests/mod.rs`

<!-- file: src/features/list/infra/repositories/sqlite/tests/mod.rs -->
```rust
mod deletes;
mod queries;
mod query_plans;
mod saves;
mod support;
mod updates;
```

O módulo registra o apoio e os testes de gravação, consulta, plano de execução, atualização e exclusão.

### `src/features/list/infra/repositories/sqlite/tests/support.rs`

<!-- file: src/features/list/infra/repositories/sqlite/tests/support.rs -->
```rust
use crate::infra::database::sqlite::connection::open_database;
use sqlx::SqlitePool;

pub async fn test_database() -> SqlitePool {
    open_database(":memory:")
        .await
        .expect("o banco em memória deveria abrir")
}
```

Este arquivo prepara dados e funções de apoio para que os cenários de teste possam se concentrar no resultado da operação.

## 11. Teste a gravação

Com o banco de teste preparado, confira o que a gravação persiste e como o adaptador trata falhas.

### `src/features/list/infra/repositories/sqlite/tests/saves.rs`

<!-- file: src/features/list/infra/repositories/sqlite/tests/saves.rs -->
```rust
use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::sqlite::{
        sqlite_list_repository::SqliteListRepository, tests::support::test_database,
    },
};
#[tokio::test]
async fn saves_a_list_in_sqlite() {
    let database = test_database().await;

    let repository = SqliteListRepository::new(database.clone());
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let rows: Vec<(String, String)> = sqlx::query_as("SELECT id, name FROM lists")
        .fetch_all(&database)
        .await
        .expect("a consulta SQL deveria funcionar");

    assert_eq!(rows, vec![(list.id.to_string(), "Compras".to_owned())]);
}

#[tokio::test]
async fn rejects_a_duplicate_list_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };

    repository
        .save(&list)
        .await
        .expect("a primeira gravação deveria funcionar");
    let result = repository.save(&list).await;

    assert!(matches!(
        result,
        Err(ListRepositoryError::ConstraintViolation)
    ));
}
```

O primeiro teste consulta diretamente a linha salva para conferir os valores no banco. O segundo repete um ID e verifica se o erro do banco vira `ConstraintViolation`.

## 12. Teste as consultas

Depois da gravação, confira as leituras, a ordenação e os casos sem resultados.

### `src/features/list/infra/repositories/sqlite/tests/queries.rs`

<!-- file: src/features/list/infra/repositories/sqlite/tests/queries.rs -->
```rust
use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::sqlite::{
        sqlite_list_repository::SqliteListRepository, tests::support::test_database,
    },
};
#[tokio::test]
async fn finds_saved_lists() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);

    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let lists = repository
        .find_all(Default::default())
        .await
        .expect("a listagem deveria funcionar");
    assert_eq!(lists.len(), 1);
    assert_eq!(lists[0].id, list.id);
    assert_eq!(lists[0].name, list.name);
}

#[tokio::test]
async fn rejects_invalid_data_from_database() {
    let database = test_database().await;
    sqlx::query("INSERT INTO lists (id, name) VALUES (?1, ?2)")
        .bind("invalid-uuid")
        .bind("Compras")
        .execute(&database)
        .await
        .expect("o registro inválido deveria ser inserido para o teste");
    let repository = SqliteListRepository::new(database);

    let error = repository
        .find_all(Default::default())
        .await
        .expect_err("o UUID inválido armazenado deveria impedir a reconstrução da lista");
    assert!(matches!(&error, ListRepositoryError::Persistence));
}

#[tokio::test]
async fn finds_list_by_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let found = repository
        .find_by_id(list.id)
        .await
        .expect("a busca por ID deveria funcionar")
        .expect("a lista salva deveria existir");
    assert_eq!(found.id, list.id);
    assert_eq!(found.name, list.name);
}

#[tokio::test]
async fn returns_empty_when_no_lists_exist() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    assert!(
        repository
            .find_all(Default::default())
            .await
            .expect("a listagem vazia deveria funcionar")
            .is_empty()
    );
}

#[tokio::test]
async fn returns_none_for_missing_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    assert!(
        repository
            .find_by_id(ListId::new())
            .await
            .expect("a busca por ID inexistente deveria funcionar")
            .is_none()
    );
}
```

Os testes conferem buscas por ID, listagem vazia e lista ausente. Também inserem dados inválidos diretamente no banco para verificar se o repositório rejeita uma linha que não consegue reconstruir como `List`.

## 13. Verifique o plano de consulta

Com os resultados verificados, confira o índice que o SQLite escolhe para a consulta.

### `src/features/list/infra/repositories/sqlite/tests/query_plans.rs`

<!-- file: src/features/list/infra/repositories/sqlite/tests/query_plans.rs -->
```rust
use crate::features::list::infra::repositories::sqlite::{
    find_lists::SQL, tests::support::test_database,
};

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    // SQL é uma constante do repositório, sem dados externos.
    let statement = sqlx::AssertSqlSafe(format!("EXPLAIN QUERY PLAN {SQL}"));
    let rows: Vec<(i64, i64, i64, String)> = sqlx::query_as(statement)
        .bind(51)
        .bind(100)
        .fetch_all(&database)
        .await
        .expect("o plano deveria ser consultado");
    let details: Vec<_> = rows.into_iter().map(|(_, _, _, detail)| detail).collect();
    let plan = details.join(
        "
",
    );
    assert!(plan.contains("lists_name_id_idx"), "{plan}");
    assert!(!plan.contains("ORDER BY"), "{plan}");
}
```

Um plano de consulta descreve como o banco pretende executar um comando SQL.

O teste reaproveita a constante `SQL` do repositório. Como o texto é montado somente com `EXPLAIN QUERY PLAN` e essa constante, usamos `AssertSqlSafe`. Os valores dos parâmetros continuam chegando com `bind`. A consulta devolve quatro colunas por linha. A quarta, `detail`, descreve a etapa do plano que os asserts conferem.

A consulta pede `ORDER BY name, id`. Como o índice `lists_name_id_idx` já organiza as entradas por nome e usa o ID para desempatar, o SQLite pode percorrê-lo nessa ordem e evitar uma etapa extra de ordenação.

1. `assert!(plan.contains("lists_name_id_idx"), "{plan}")` verifica se o SQLite escolheu o índice esperado.
2. `assert!(!plan.contains("ORDER BY"), "{plan}")` verifica se o plano ficou sem uma etapa separada de ordenação. O `ORDER BY name, id` continua no `SELECT`, onde define a ordem dos resultados.

Se uma dessas condições falhar, o teste mostra o texto do plano. Assim, ele pode detectar que a listagem deixou de usar o índice mesmo quando os testes que conferem a ordem dos dados continuam passando.

## 14. Teste a atualização

Depois de verificar as consultas, confira se a alteração preserva os outros registros.

### `src/features/list/infra/repositories/sqlite/tests/updates.rs`

<!-- file: src/features/list/infra/repositories/sqlite/tests/updates.rs -->
```rust
use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, UpdateListOutcome},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::sqlite::{
        sqlite_list_repository::SqliteListRepository, tests::support::test_database,
    },
};
#[tokio::test]
async fn updates_list_name() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database.clone());
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string()).expect("o nome inicial deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Outra lista".to_string()).unwrap(),
    };
    repository.save(&other).await.unwrap();

    let name = ListName::try_from("Escola".to_string()).expect("o novo nome deveria ser válido");
    assert_eq!(
        repository
            .update_name(list.id, &name)
            .await
            .expect("a atualização deveria funcionar"),
        UpdateListOutcome::Updated
    );
    let name: String = sqlx::query_scalar("SELECT name FROM lists WHERE id = ?1")
        .bind(list.id.to_string())
        .fetch_one(&database)
        .await
        .expect("a consulta do nome atualizado deveria funcionar");
    assert_eq!(name, "Escola");
    let all = repository.find_all(Default::default()).await.unwrap();
    assert_eq!(all.len(), 2);
    let preserved = all.iter().find(|item| item.id == other.id).unwrap();
    assert_eq!(preserved.name, other.name);
}

#[tokio::test]
async fn update_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    let name =
        ListName::try_from("Escola".to_string()).expect("o nome de teste deveria ser válido");
    assert_eq!(
        repository
            .update_name(ListId::new(), &name)
            .await
            .expect("a atualização por ID inexistente deveria retornar sem erro"),
        UpdateListOutcome::NotFound
    );
}
```

O teste consulta a linha após a atualização para confirmar o novo nome. Com um ID ausente, espera `NotFound`.

## 15. Teste a exclusão

Por fim, confira a remoção e o resultado para um ID ausente.

### `src/features/list/infra/repositories/sqlite/tests/deletes.rs`

<!-- file: src/features/list/infra/repositories/sqlite/tests/deletes.rs -->
```rust
use crate::features::list::{
    app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::sqlite::{
        sqlite_list_repository::SqliteListRepository, tests::support::test_database,
    },
};
#[tokio::test]
async fn deletes_existing_list() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database.clone());
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let other = List {
        id: ListId::new(),
        name: ListName::try_from("Outra lista".to_string()).unwrap(),
    };
    repository.save(&other).await.unwrap();

    assert_eq!(
        repository
            .delete(list.id)
            .await
            .expect("a exclusão deveria funcionar"),
        DeleteListOutcome::Deleted
    );

    let rows: Vec<String> = sqlx::query_scalar("SELECT id FROM lists")
        .fetch_all(&database)
        .await
        .expect("a consulta após exclusão deveria funcionar");
    assert_eq!(rows, vec![other.id.to_string()]);
    assert_eq!(
        repository.delete(list.id).await.unwrap(),
        DeleteListOutcome::NotFound
    );
}

#[tokio::test]
async fn delete_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = SqliteListRepository::new(database);
    assert_eq!(
        repository
            .delete(ListId::new())
            .await
            .expect("a exclusão por ID inexistente deveria retornar sem erro"),
        DeleteListOutcome::NotFound
    );
}
```

Os testes verificam se a lista escolhida some e se o repositório devolve `NotFound` ao tentar excluir um ID que não existe.

## 16. Confira esta versão

Com os arquivos desta aula no lugar, execute os comandos abaixo.

Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.

```bash
cargo fmt --check
```

`--check` pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.

```bash
cargo test
```

O resultado esperado é 63 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.

## 17. Confira os arquivos da aula

Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.

```text
lists-and-tasks/
├── Cargo.lock
├── Cargo.toml
└── src/
    ├── features/
    │   └── list/
    │       ├── infra/
    │       │   ├── mod.rs
    │       │   └── repositories/
    │       │       ├── mod.rs
    │       │       └── sqlite/
    │       │           ├── delete_list.rs
    │       │           ├── error.rs
    │       │           ├── find_list.rs
    │       │           ├── find_lists.rs
    │       │           ├── list_row.rs
    │       │           ├── mod.rs
    │       │           ├── save_list.rs
    │       │           ├── sqlite_list_repository.rs
    │       │           ├── tests/
    │       │           │   ├── deletes.rs
    │       │           │   ├── mod.rs
    │       │           │   ├── queries.rs
    │       │           │   ├── query_plans.rs
    │       │           │   ├── saves.rs
    │       │           │   ├── support.rs
    │       │           │   └── updates.rs
    │       │           └── update_list.rs
    │       └── mod.rs
    ├── infra/
    │   ├── database/
    │   │   ├── mod.rs
    │   │   └── sqlite/
    │   │       ├── connection.rs
    │   │       ├── error.rs
    │   │       ├── migrations/
    │   │       │   ├── 0001_create_lists.sql
    │   │       │   ├── 0002_index_lists.sql
    │   │       │   ├── 0003_create_tasks.sql
    │   │       │   └── 0004_index_tasks.sql
    │   │       ├── mod.rs
    │   │       └── tests/
    │   │           ├── foreign_keys.rs
    │   │           ├── migrations.rs
    │   │           ├── mod.rs
    │   │           └── support.rs
    │   └── mod.rs
    └── main.rs
```

## 18. Confira sua compreensão

Com a infraestrutura e o repositório de listas testados, retome a ordem do esquema, a cascata e a leitura do plano de consulta.

Escolha uma alternativa por pergunta. Depois, abra a resposta para conferir seu raciocínio.

### 1. Em que ordem open_database aplica os scripts nesta etapa?

- **A.** Índice das listas, depois tabela de listas
- **B.** Tabela de tarefas, depois tabela de listas
- **C.** Tabela de listas, depois índice das listas

<details>
<summary>Ver resposta</summary>

**C.** O índice depende da tabela. A função executa os scripts na ordem declarada nos include_str!.

</details>

### 2. O que permite excluir as tarefas ao apagar a lista?

- **A.** A chave estrangeira com ON DELETE CASCADE, habilitada em cada conexão do pool
- **B.** O pool encontra as tarefas pelo ID da lista
- **C.** O DELETE retorna o nome da lista ao repositório

<details>
<summary>Ver resposta</summary>

**A.** O SQLx aplica foreign_keys(true) a cada conexão. A tabela de tarefas usa ON DELETE CASCADE para que o SQLite exclua as tarefas vinculadas.

</details>

### 3. O que o teste com EXPLAIN QUERY PLAN verifica?

- **A.** Se o corpo JSON inclui name e id
- **B.** Se a consulta usa o índice composto e evita uma etapa extra de ordenação
- **C.** Se a consulta devolve a mesma quantidade de listas em todas as páginas

<details>
<summary>Ver resposta</summary>

**B.** O índice organiza as entradas por nome e ID. O teste procura seu nome no plano e verifica se há uma etapa separada de ordenação.

</details>
