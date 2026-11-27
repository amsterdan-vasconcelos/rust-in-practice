# 03 — Persistência de listas com Turso local

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Abrir o banco somente na borda
- Mapear textos para tipos do domínio
- Verificar gravação, consulta, isolamento e índices

## Construção e decisões

Só agora instalamos o banco. O adaptador implementa ListRepository com o driver Turso do Toasty. ListRow é um modelo da infraestrutura e valida os dados antes de reconstruir uma List. Os testes usam Turso em memória e observam SQL real, inclusive que outra lista não muda ao atualizar/excluir uma. Na etapa de listas, `open_database` executa apenas os dois arquivos SQL da tabela e do índice de listas. Cada arquivo tem uma instrução idempotente passada diretamente para `toasty::sql::statement`. A listagem e o teste `EXPLAIN` compartilham a mesma consulta. A tabela e o índice de tarefas entram na aula 08. Não declaramos testes de migração de tarefas antes de ensiná-las.

## Comandos

Execute os comandos na pasta `lists-and-tasks`.

```bash
cargo add turso@0.8.3 --no-default-features
cargo add toasty --git https://github.com/tokio-rs/toasty.git --rev 674e77a4547a353aee67f8635dd2f3f496d267c5 --no-default-features --features turso
```

As versões de cargo add acima são requisitos de versão, não uma garantia de que um Cargo.lock novo será idêntico ao da base. O manifesto completo abaixo é o checkpoint esperado; o lockfile da versão concluída acompanha o repositório.

## Arquivos completos

Substitua o conteúdo inteiro de cada arquivo indicado. Arquivos não listados permanecem como na aula anterior. Os testes fazem parte dos blocos; não acrescente uma segunda cópia deles. Todos os caminhos são relativos à raiz do projeto de estudo.

Os adaptadores da feature de listas ficam em `src/features/list/infra/repositories/turso`. A conexão e os scripts de migração ficam em `src/infra/database/turso`.

### `Cargo.toml`

<!-- file: Cargo.toml -->
```toml
[package]
name = "lists-and-tasks"
version = "0.1.0"
edition = "2024"

[dependencies]
thiserror = "2"
uuid = { version = "1", features = ["v4"] }

toasty = { git = "https://github.com/tokio-rs/toasty.git", rev = "674e77a4547a353aee67f8635dd2f3f496d267c5", default-features = false, features = ["turso"] }
turso = { version = "0.8.3", default-features = false }

[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
```

### `src/features/list/infra/mod.rs`

<!-- file: src/features/list/infra/mod.rs -->
```rust
pub mod repositories;
```

### `src/features/list/infra/repositories/mod.rs`

<!-- file: src/features/list/infra/repositories/mod.rs -->
```rust
pub mod turso;
```

### `src/features/list/infra/repositories/turso/delete_list.rs`

<!-- file: src/features/list/infra/repositories/turso/delete_list.rs -->
```rust
use crate::{
    features::list::{
        app::interfaces::list_repository::{DeleteListOutcome, ListRepositoryError},
        domain::list_id::ListId,
    },
    infra::database::turso::connection::connect,
};

use toasty::{Db, sql};

pub async fn delete_list(
    database: &Db,
    id: ListId,
) -> Result<DeleteListOutcome, ListRepositoryError> {
    let mut connection = connect(database).await?;
    let id = id.to_string();
    let affected = sql::statement("DELETE FROM lists WHERE id = ?1")
        .bind(id.as_str())
        .exec(&mut connection)
        .await?;

    Ok(if affected > 0 {
        DeleteListOutcome::Deleted
    } else {
        DeleteListOutcome::NotFound
    })
}
```

### `src/features/list/infra/repositories/turso/error.rs`

<!-- file: src/features/list/infra/repositories/turso/error.rs -->
```rust
use crate::{
    features::list::app::interfaces::list_repository::ListRepositoryError,
    infra::database::turso::error::is_constraint,
};

impl From<toasty::Error> for ListRepositoryError {
    fn from(error: toasty::Error) -> Self {
        if error.is_serialization_failure() {
            Self::Busy
        } else if is_constraint(&error) {
            Self::ConstraintViolation
        } else {
            Self::Persistence
        }
    }
}
```

### `src/features/list/infra/repositories/turso/find_list.rs`

<!-- file: src/features/list/infra/repositories/turso/find_list.rs -->
```rust
use toasty::Db;

use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId},
    infra::repositories::turso::list_row::ListRow,
};

pub async fn find_list(database: &Db, id: ListId) -> Result<Option<List>, ListRepositoryError> {
    let row = ListRow::all()
        .filter(ListRow::fields().id().eq(id.to_string()))
        .first()
        .exec(&mut database.clone())
        .await?;
    row.map(ListRow::into_list).transpose()
}
```

### `src/features/list/infra/repositories/turso/find_lists.rs`

<!-- file: src/features/list/infra/repositories/turso/find_lists.rs -->
```rust
use toasty::{Db, schema::Load, sql};

use crate::{
    features::list::{
        app::interfaces::list_repository::ListRepositoryError, domain::list::List,
        infra::repositories::turso::list_row::ListRow,
    },
    shared::pagination::Pagination,
};

pub const SQL: &str = "SELECT id, name FROM lists ORDER BY name, id LIMIT ?1 OFFSET ?2";

pub async fn find_lists(
    database: &Db,
    pagination: Pagination,
) -> Result<Vec<List>, ListRepositoryError> {
    let rows = sql::query(SQL)
        .bind(pagination.fetch_limit())
        .bind(pagination.offset())
        .exec(&mut database.clone())
        .await?;
    rows.into_iter()
        .map(|row| ListRow::load(row)?.into_list())
        .collect()
}
```

### `src/features/list/infra/repositories/turso/list_row.rs`

<!-- file: src/features/list/infra/repositories/turso/list_row.rs -->
```rust
use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError,
    domain::{list::List, list_id::ListId, list_name::ListName},
};

#[derive(Debug, toasty::Model)]
#[table = "lists"]
pub struct ListRow {
    #[key]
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

### `src/features/list/infra/repositories/turso/mod.rs`

<!-- file: src/features/list/infra/repositories/turso/mod.rs -->
```rust
mod delete_list;
mod error;
mod find_list;
mod find_lists;
mod list_row;
mod save_list;
pub mod turso_list_repository;
mod update_list;

#[cfg(test)]
mod tests;
```

### `src/features/list/infra/repositories/turso/save_list.rs`

<!-- file: src/features/list/infra/repositories/turso/save_list.rs -->
```rust
use toasty::Db;

use crate::features::list::{
    app::interfaces::list_repository::ListRepositoryError, domain::list::List,
    infra::repositories::turso::list_row::ListRow,
};

pub async fn save_list(database: &Db, list: &List) -> Result<(), ListRepositoryError> {
    ListRow::create()
        .id(list.id.to_string())
        .name(list.name.as_str())
        .exec(&mut database.clone())
        .await?;
    Ok(())
}
```

### `src/features/list/infra/repositories/turso/tests/deletes.rs`

<!-- file: src/features/list/infra/repositories/turso/tests/deletes.rs -->
```rust
use toasty::sql;

use crate::features::list::infra::repositories::turso::tests::support::test_database;
use crate::features::list::{
    app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::turso_list_repository::TursoListRepository,
};
#[tokio::test]
async fn deletes_existing_list() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let repository = TursoListRepository::new(database);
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

    let rows = sql::query("SELECT id FROM lists")
        .exec(&mut connection)
        .await
        .expect("a consulta após exclusão deveria funcionar");
    assert_eq!(rows.len(), 1);
    let remaining_id = rows[0].as_record_unwrap()[0].as_str().unwrap();
    assert_eq!(remaining_id, other.id.to_string());
    assert_eq!(
        repository.delete(list.id).await.unwrap(),
        DeleteListOutcome::NotFound
    );
}

#[tokio::test]
async fn delete_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
    assert_eq!(
        repository
            .delete(ListId::new())
            .await
            .expect("a exclusão por ID inexistente deveria retornar sem erro"),
        DeleteListOutcome::NotFound
    );
}
```

### `src/features/list/infra/repositories/turso/tests/mod.rs`

<!-- file: src/features/list/infra/repositories/turso/tests/mod.rs -->
```rust
mod deletes;
mod queries;
mod query_plans;
mod saves;
mod support;
mod updates;
```

### `src/features/list/infra/repositories/turso/tests/queries.rs`

<!-- file: src/features/list/infra/repositories/turso/tests/queries.rs -->
```rust
use toasty::sql;

use crate::features::list::infra::repositories::turso::tests::support::test_database;
use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::turso_list_repository::TursoListRepository,
};
#[tokio::test]
async fn finds_saved_lists() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);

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
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    sql::statement("INSERT INTO lists (id, name) VALUES (?1, ?2)")
        .bind("invalid-uuid")
        .bind("Compras")
        .exec(&mut connection)
        .await
        .expect("o registro inválido deveria ser inserido para o teste");
    let repository = TursoListRepository::new(database);

    let error = repository
        .find_all(Default::default())
        .await
        .expect_err("o UUID inválido armazenado deveria impedir a reconstrução da lista");
    assert!(matches!(&error, ListRepositoryError::Persistence));
}

#[tokio::test]
async fn finds_list_by_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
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
    let repository = TursoListRepository::new(database);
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
    let repository = TursoListRepository::new(database);
    assert!(
        repository
            .find_by_id(ListId::new())
            .await
            .expect("a busca por ID inexistente deveria funcionar")
            .is_none()
    );
}
```

### `src/features/list/infra/repositories/turso/tests/query_plans.rs`

<!-- file: src/features/list/infra/repositories/turso/tests/query_plans.rs -->
```rust
use toasty::sql;

use crate::features::list::infra::repositories::turso::find_lists::SQL;
use crate::features::list::infra::repositories::turso::tests::support::test_database;

#[tokio::test]
async fn listing_uses_its_composite_index() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let rows = sql::query(format!("EXPLAIN QUERY PLAN {SQL}"))
        .bind(51)
        .bind(100)
        .exec(&mut connection)
        .await
        .expect("o plano deveria ser consultado");
    let details: Vec<_> = rows
        .iter()
        .map(|row| {
            row.as_record_unwrap()[3]
                .as_str()
                .expect("o detalhe deveria ser texto")
        })
        .collect();
    let plan = details.join("\n");
    assert!(plan.contains("lists_name_id_idx"), "{plan}");
    assert!(!plan.contains("ORDER BY"), "{plan}");
}
```

### `src/features/list/infra/repositories/turso/tests/saves.rs`

<!-- file: src/features/list/infra/repositories/turso/tests/saves.rs -->
```rust
use toasty::sql;

use crate::features::list::infra::repositories::turso::tests::support::test_database;
use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::turso_list_repository::TursoListRepository,
};
#[tokio::test]
async fn saves_a_list_in_turso() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");

    let repository = TursoListRepository::new(database);
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a lista deveria ser salva");

    let rows = sql::query("SELECT id, name FROM lists")
        .exec(&mut connection)
        .await
        .expect("a consulta SQL deveria funcionar");

    let row = rows
        .first()
        .expect("a lista salva deveria existir")
        .as_record_unwrap();
    let saved_id = row[0]
        .as_str()
        .expect("a coluna de ID deveria conter texto");
    let saved_name = row[1]
        .as_str()
        .expect("a coluna de nome deveria conter texto");

    assert_eq!(saved_id, list.id.to_string());
    assert_eq!(saved_name, "Compras");
    assert_eq!(rows.len(), 1);
}

#[tokio::test]
async fn rejects_a_duplicate_list_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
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

### `src/features/list/infra/repositories/turso/tests/support.rs`

<!-- file: src/features/list/infra/repositories/turso/tests/support.rs -->
```rust
use crate::infra::database::turso::connection::open_database;
use toasty::Db;

pub async fn test_database() -> Db {
    open_database(":memory:")
        .await
        .expect("o banco em memória deveria abrir")
}
```

### `src/features/list/infra/repositories/turso/tests/updates.rs`

<!-- file: src/features/list/infra/repositories/turso/tests/updates.rs -->
```rust
use toasty::sql;

use crate::features::list::infra::repositories::turso::tests::support::test_database;
use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, UpdateListOutcome},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::turso_list_repository::TursoListRepository,
};
#[tokio::test]
async fn updates_list_name() {
    let database = test_database().await;
    let mut connection = crate::infra::database::turso::connection::connect(&database)
        .await
        .expect("a conexão deveria abrir");
    let repository = TursoListRepository::new(database);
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
    let rows = sql::query("SELECT name FROM lists WHERE id = ?1")
        .bind(list.id.to_string())
        .exec(&mut connection)
        .await
        .expect("a consulta do nome atualizado deveria funcionar");
    let row = rows
        .first()
        .expect("a lista atualizada deveria existir")
        .as_record_unwrap();
    let name = row[0]
        .as_str()
        .expect("a coluna de nome deveria conter texto");
    assert_eq!(name, "Escola");
    let all = repository.find_all(Default::default()).await.unwrap();
    assert_eq!(all.len(), 2);
    let preserved = all.iter().find(|item| item.id == other.id).unwrap();
    assert_eq!(preserved.name, other.name);
}

#[tokio::test]
async fn update_returns_not_found_for_missing_id() {
    let database = test_database().await;
    let repository = TursoListRepository::new(database);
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

### `src/features/list/infra/repositories/turso/turso_list_repository.rs`

<!-- file: src/features/list/infra/repositories/turso/turso_list_repository.rs -->
```rust
use crate::features::list::infra::repositories::turso::{
    delete_list::delete_list, find_list::find_list, find_lists::find_lists, save_list::save_list,
    update_list::update_list,
};
use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    shared::pagination::Pagination,
};

use toasty::Db;

#[derive(Clone)]
pub struct TursoListRepository {
    database: Db,
}

impl TursoListRepository {
    pub fn new(database: Db) -> Self {
        Self { database }
    }
}

impl ListRepository for TursoListRepository {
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

### `src/features/list/infra/repositories/turso/update_list.rs`

<!-- file: src/features/list/infra/repositories/turso/update_list.rs -->
```rust
use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepositoryError, UpdateListOutcome},
        domain::{list_id::ListId, list_name::ListName},
    },
    infra::database::turso::connection::connect,
};

use toasty::{Db, sql};

pub async fn update_list(
    database: &Db,
    id: ListId,
    name: &ListName,
) -> Result<UpdateListOutcome, ListRepositoryError> {
    let mut connection = connect(database).await?;
    let id = id.to_string();
    let affected = sql::statement("UPDATE lists SET name = ?1 WHERE id = ?2")
        .bind(name.as_str())
        .bind(id.as_str())
        .exec(&mut connection)
        .await?;

    Ok(if affected > 0 {
        UpdateListOutcome::Updated
    } else {
        UpdateListOutcome::NotFound
    })
}
```

### `src/features/list/mod.rs`

<!-- file: src/features/list/mod.rs -->
```rust
pub mod app;
pub mod domain;
pub mod infra;
```

### `src/infra/mod.rs`

<!-- file: src/infra/mod.rs -->
```rust
pub mod database;
```

### [src/infra/database/turso/error.rs](../../src/infra/database/turso/error.rs)

<!-- file: src/infra/database/turso/error.rs -->
```rust
use std::error::Error as _;

use toasty::Error;

pub fn is_constraint(error: &Error) -> bool {
    std::iter::successors(error.source(), |&source| source.source()).any(|source| {
        matches!(
            source.downcast_ref::<turso::Error>(),
            Some(turso::Error::Constraint(_))
        )
    })
}
```

### `src/infra/database/turso/mod.rs`

<!-- file: src/infra/database/turso/mod.rs -->
```rust
pub mod connection;
pub mod error;
```

### `src/infra/database/turso/connection.rs`

<!-- file: src/infra/database/turso/connection.rs -->
```rust
use toasty::{Connection, Db, Error, sql};

pub async fn open_database(path: &str) -> Result<Db, Error> {
    let database = Db::builder()
        .models(toasty::models!(crate::*))
        .connect(&format!("turso:{path}"))
        .await?;
    let mut connection = connect(&database).await?;

    for statement in [
        include_str!("migrations/0001_create_lists.sql"),
        include_str!("migrations/0003_index_lists.sql"),
    ] {
        sql::statement(statement).exec(&mut connection).await?;
    }

    Ok(database)
}

pub async fn connect(database: &Db) -> Result<Connection, Error> {
    let mut connection = database.connection().await?;
    sql::statement("PRAGMA foreign_keys = ON")
        .exec(&mut connection)
        .await?;
    Ok(connection)
}
```

### `src/infra/database/turso/migrations/0001_create_lists.sql`

<!-- file: src/infra/database/turso/migrations/0001_create_lists.sql -->
```sql
CREATE TABLE IF NOT EXISTS lists (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL
);
```

### `src/infra/database/turso/migrations/0003_index_lists.sql`

<!-- file: src/infra/database/turso/migrations/0003_index_lists.sql -->
```sql
CREATE INDEX IF NOT EXISTS lists_name_id_idx ON lists(name, id);
```

### `src/infra/database/mod.rs`

<!-- file: src/infra/database/mod.rs -->
```rust
pub mod turso;
```

### `src/main.rs`

<!-- file: src/main.rs -->
```rust
mod features;
mod infra;
mod shared;

fn main() {}
```

## Verificação antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **37 testes aprovados**.

Avisos de código ainda não usado podem aparecer antes de todas as bordas estarem conectadas; eles não representam testes com falha. Não esconda esses avisos com allow indiscriminado. O Clippy rigoroso é exigido sobre a versão completa.

## Exercício de compreensão

Mostre qual teste detectaria um UPDATE que esquecesse o WHERE.
