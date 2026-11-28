# 05 — Persistência de listas com Turso local

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Abrir o banco somente na borda
- Mapear textos para tipos do domínio
- Verificar gravação, consulta, isolamento e índices

## Construção e decisões

Só agora instalamos o banco. O adaptador implementa ListRepository com o driver Turso do Toasty. ListRow é um modelo da infraestrutura e valida os dados antes de reconstruir uma List. Os testes usam Turso em memória e observam SQL real, inclusive que outra lista não muda ao atualizar/excluir uma. Na etapa de listas, `open_database` executa apenas os dois arquivos SQL da tabela e do índice de listas. Cada arquivo tem uma instrução idempotente passada diretamente para `toasty::sql::statement`. A listagem e o teste `EXPLAIN` compartilham a mesma consulta. A tabela e o índice de tarefas entram na aula 10. Não declaramos testes de migração de tarefas antes de ensiná-las.

Na raiz de `lists-and-tasks`, siga os arquivos na ordem abaixo. Use cada bloco como a versão inteira do arquivo naquela etapa.

## Adicione Toasty e Turso local

Agora o projeto precisa de um banco real. Toasty abre a conexão e executa SQL. A crate Turso permite reconhecer os erros retornados pelo driver. Deixe os recursos opcionais padrão desligados, pois as consultas da aula usam apenas o banco local.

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

A feature `turso` do Toasty habilita o driver local. `default-features = false` desliga as features padrão das duas crates. As features de `uuid` e `tokio` foram configuradas nas aulas de domínio e aplicação.

## Declare os módulos globais do banco

A conexão e as migrações serão usadas pelas duas features. Comece pela estrutura de `src/infra/database/turso`.

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/infra/database/turso/migrations
```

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
pub mod turso;
```

A declaração `turso` identifica a implementação de banco escolhida para este projeto.

### `src/infra/database/turso/mod.rs`

<!-- file: src/infra/database/turso/mod.rs -->
```rust
pub mod connection;
pub mod error;
```

`connection` expõe a abertura do banco. `error` expõe a função que classifica erros do driver para os repositórios.

## Crie o esquema, abra a conexão e classifique os erros

Com os módulos globais declarados, crie a tabela de listas no script `0001` e o índice no `0002`. Depois implemente a conexão que aplica as migrações e a função que identifica violações de restrição.

### `src/infra/database/turso/migrations/0001_create_lists.sql`

<!-- file: src/infra/database/turso/migrations/0001_create_lists.sql -->
```sql
CREATE TABLE IF NOT EXISTS lists (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL
);
```

A tabela de listas guarda o UUID como texto e exige que o nome esteja presente.

### `src/infra/database/turso/migrations/0002_index_lists.sql`

<!-- file: src/infra/database/turso/migrations/0002_index_lists.sql -->
```sql
CREATE INDEX IF NOT EXISTS lists_name_id_idx ON lists(name, id);
```

O índice acompanha os campos usados para filtrar ou ordenar a página.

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
        include_str!("migrations/0002_index_lists.sql"),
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

`open_database` prepara o banco e devolve um `Db` para os serviços compartilharem. O `Db` dá acesso ao pool de conexões. Já a `Connection` é a conexão específica pela qual enviamos os comandos.

1. **Configure o Toasty.** `Db::builder()` começa a configuração. `models!(crate::*)` reúne os modelos do Toasty registrados no projeto, como `ListRow`, que entra mais adiante nesta aula. O prefixo `turso:` seleciona o driver. O caminho `todo.db` usa um arquivo e `:memory:` usa um banco em memória.
2. **Ative as chaves estrangeiras.** O helper `connect(&database)` pega uma conexão do pool e executa `PRAGMA foreign_keys = ON` nela. O ajuste vale por conexão, então o helper o aplica a cada conexão obtida. As chaves estrangeiras serão usadas para vincular tarefas a listas e excluir tarefas em cascata.
3. **Execute os scripts em ordem.** `include_str!` incorpora o conteúdo de cada arquivo na compilação, com caminho relativo a `connection.rs`. O `for` envia cada comando pela mesma conexão com `sql::statement(...).exec(&mut connection)`. A função lista primeiro a tabela e depois o índice que depende dela. `IF NOT EXISTS` permite executar os scripts ao reabrir o banco e manter a tabela e o índice que já existem. [Documentação de include_str!](https://doc.rust-lang.org/std/macro.include_str.html)
4. **Propague as falhas.** `await` espera a operação e `?` devolve o erro imediatamente se ela falhar. `Ok(database)` só é alcançado depois de executar os dois scripts.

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

Se um `INSERT` tentar repetir um ID de lista, o Turso rejeita a operação porque `id` é a chave primária. O repositório recebe um `toasty::Error`, que pode guardar o erro do Turso em sua cadeia de causas.

1. **Leia a primeira causa.** `use std::error::Error as _;` coloca a trait em escopo para chamar `source()`. O nome `Error` da assinatura vem de `toasty::Error`. `source()` devolve `Some` com a causa ou `None` quando ela não existe. [Documentação de Error::source](https://doc.rust-lang.org/std/error/trait.Error.html#method.source)
2. **Siga de causa em causa.** `successors` começa com `error.source()` e usa a função `|&source| source.source()` para obter a próxima causa. Cada item já é uma referência ao erro, e a função recebe uma referência ao item. O padrão `&source` remove essa camada extra. `None` encerra o iterador. [Documentação de successors](https://doc.rust-lang.org/std/iter/fn.successors.html)
3. **Confira o tipo e a variante.** `downcast_ref::<turso::Error>()` devolve uma referência à causa quando ela é do tipo `turso::Error`. Em seguida, `matches!` procura a variante `Constraint` e `_` ignora seu conteúdo.

`any` retorna `true` no primeiro acerto ou `false` se a cadeia terminar sem encontrar a variante. Mais adiante, o repositório usa esse resultado para devolver `ListRepositoryError::ConstraintViolation` sem depender do texto da mensagem.

## Declare os módulos e prepare os erros do repositório

Com a infraestrutura global do banco pronta, passe para a feature de listas. O diretório `repositories/turso` reúne os arquivos que implementam o contrato usando esse banco.

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/features/list/infra/repositories/turso
```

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
pub mod turso;
```

O módulo `turso` reúne a implementação de persistência escolhida para listas.

### `src/features/list/infra/repositories/turso/mod.rs`

<!-- file: src/features/list/infra/repositories/turso/mod.rs -->
```rust
mod delete_list;
mod error;
mod find_list;
mod find_lists;
mod list_row;
mod save_list;
mod update_list;

pub mod turso_list_repository;

#[cfg(test)]
mod tests;
```

Os arquivos de SQL, conversão de linhas e erros ficam privados. O módulo público `turso_list_repository` expõe o adaptador, e `tests` só é declarado nas compilações de teste.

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

As operações do repositório retornam `ListRepositoryError`, e `.exec(...).await` pode falhar com `toasty::Error`. O operador `?` usa essa implementação de `From` para converter o erro antes de propagá-lo. Implemente a conversão antes de escrever `save_list`, `find_list` e `find_lists`.

## Converta as linhas e implemente a criação e as consultas

Com a conversão de erros pronta, implemente `ListRow`, que converte os dados entre o banco e o domínio. Em seguida, use esse modelo na criação e nas consultas.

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

Os campos vêm do banco como texto. A conversão chama os construtores do domínio e pode falhar mesmo quando a consulta SQL foi bem-sucedida.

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

O INSERT recebe os valores por parâmetros. Assim, o nome entra como dado em vez de fazer parte do texto SQL.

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

`filter` limita a busca ao ID informado, e `first` devolve uma linha opcional. `map` tenta converter a linha quando ela existe. `transpose()` troca `Option<Result<...>>` por `Result<Option<...>, ...>`, mantendo a lista ausente em `Ok(None)` e uma falha de conversão em `Err`.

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

A consulta solicita até limit + 1 linhas. Ordenar por nome e depois por ID desempata listas com nomes iguais.

## Implemente atualização, exclusão e conecte o contrato

Com a criação e as consultas prontas, implemente a atualização e a exclusão usando a mesma conversão de erros. Por último, conecte essas operações à implementação de `ListRepository`.

### `src/features/list/infra/repositories/turso/update_list.rs`

<!-- file: src/features/list/infra/repositories/turso/update_list.rs -->
```rust
use crate::features::list::{
    app::interfaces::list_repository::{ListRepositoryError, UpdateListOutcome},
    domain::{list_id::ListId, list_name::ListName},
};

use toasty::{Db, sql};

pub async fn update_list(
    database: &Db,
    id: ListId,
    name: &ListName,
) -> Result<UpdateListOutcome, ListRepositoryError> {
    let id = id.to_string();
    let affected = sql::statement("UPDATE lists SET name = ?1 WHERE id = ?2")
        .bind(name.as_str())
        .bind(id.as_str())
        .exec(&mut database.clone())
        .await?;

    Ok(if affected > 0 {
        UpdateListOutcome::Updated
    } else {
        UpdateListOutcome::NotFound
    })
}
```

Os parâmetros ligam o novo nome a `?1` e o ID a `?2`. Uma linha afetada significa `Updated`. Se o `WHERE` não encontrar o ID, o resultado é `NotFound`.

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

`delete_list` usa `connect(database)` para ativar `PRAGMA foreign_keys = ON` na mesma conexão que executa o `DELETE`. Quando a tabela de tarefas entrar no curso, `tasks.list_id` vai referenciar `lists.id` com `ON DELETE CASCADE`. Ao excluir uma lista, o Turso também excluirá as tarefas vinculadas a ela. O helper garante que o ajuste de chaves estrangeiras esteja ativo na conexão que executa a exclusão.

### `src/features/list/infra/repositories/turso/turso_list_repository.rs`

<!-- file: src/features/list/infra/repositories/turso/turso_list_repository.rs -->
```rust
use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
        infra::repositories::turso::{
            delete_list::delete_list, find_list::find_list, find_lists::find_lists,
            save_list::save_list, update_list::update_list,
        },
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

O adaptador guarda um `Db` e implementa `ListRepository`. Cada método repassa o banco e os argumentos à operação correspondente, de modo que os casos de uso dependam do contrato.

## Teste a persistência com Turso em memória

Com o adaptador completo, verifique a gravação, as consultas, as alterações e o uso do índice com um banco em memória.

Na raiz de `lists-and-tasks`, execute o comando abaixo.

```bash
mkdir -p src/features/list/infra/repositories/turso/tests
```

Declare os módulos de teste e prepare o banco usado pelos cenários.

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

O módulo registra o apoio e os testes de gravação, consulta, plano de execução, atualização e exclusão.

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

Este arquivo prepara dados e funções de apoio para que os cenários de teste possam se concentrar no resultado da operação.

### `src/features/list/infra/repositories/turso/tests/saves.rs`

<!-- file: src/features/list/infra/repositories/turso/tests/saves.rs -->
```rust
use toasty::sql;

use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::{
        tests::support::test_database, turso_list_repository::TursoListRepository,
    },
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

O primeiro teste consulta diretamente a linha salva para conferir os valores no banco. O segundo repete um ID e verifica se o erro do banco vira `ConstraintViolation`.

### `src/features/list/infra/repositories/turso/tests/queries.rs`

<!-- file: src/features/list/infra/repositories/turso/tests/queries.rs -->
```rust
use toasty::sql;

use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::{
        tests::support::test_database, turso_list_repository::TursoListRepository,
    },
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

Os testes conferem buscas por ID, listagem vazia e lista ausente. Também inserem dados inválidos diretamente no banco para verificar se o repositório rejeita uma linha que não consegue reconstruir como `List`.

### `src/features/list/infra/repositories/turso/tests/query_plans.rs`

<!-- file: src/features/list/infra/repositories/turso/tests/query_plans.rs -->
```rust
use toasty::sql;

use crate::features::list::infra::repositories::turso::{
    find_lists::SQL, tests::support::test_database,
};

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

Um **plano de consulta** descreve como o banco pretende executar um comando SQL. O teste usa `EXPLAIN QUERY PLAN` com o mesmo `SELECT` de `find_lists`. As linhas retornadas descrevem o plano. O teste lê a quarta coluna de cada linha e junta os detalhes em `plan`. [Documentação de EXPLAIN QUERY PLAN](https://sqlite.org/eqp.html)

A consulta pede `ORDER BY name, id`. O índice `lists_name_id_idx` organiza as entradas por nome e usa o ID para desempatar, de modo que o Turso pode percorrê-lo nessa ordem.

1. `assert!(plan.contains("lists_name_id_idx"), "{plan}")` verifica se o Turso escolheu o índice esperado.
2. `assert!(!plan.contains("ORDER BY"), "{plan}")` verifica se o plano ficou sem uma etapa separada de ordenação. O `ORDER BY name, id` continua no `SELECT` e define a ordem dos resultados.

Se uma condição falhar, o teste mostra o texto do plano. Assim, ele pode detectar a perda do índice mesmo quando os testes que conferem a ordem dos dados continuam passando.

### `src/features/list/infra/repositories/turso/tests/updates.rs`

<!-- file: src/features/list/infra/repositories/turso/tests/updates.rs -->
```rust
use toasty::sql;

use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, UpdateListOutcome},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::{
        tests::support::test_database, turso_list_repository::TursoListRepository,
    },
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

O teste consulta a linha após a atualização para confirmar o novo nome. Com um ID ausente, espera `NotFound`.

### `src/features/list/infra/repositories/turso/tests/deletes.rs`

<!-- file: src/features/list/infra/repositories/turso/tests/deletes.rs -->
```rust
use toasty::sql;

use crate::features::list::{
    app::interfaces::list_repository::{DeleteListOutcome, ListRepository},
    domain::{list::List, list_id::ListId, list_name::ListName},
    infra::repositories::turso::{
        tests::support::test_database, turso_list_repository::TursoListRepository,
    },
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

Os testes verificam se a lista escolhida some e se o repositório devolve `NotFound` ao tentar excluir um ID que não existe.

## Verificação antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **37 testes aprovados**.

Avisos de código ainda não usado podem aparecer antes de todas as bordas estarem conectadas; eles não representam testes com falha. Não esconda esses avisos com allow indiscriminado. O Clippy rigoroso é exigido sobre a versão completa.

## Confira sua compreensão

Escolha uma alternativa por pergunta. Depois, abra a resposta para conferir seu raciocínio.

### 1. Em que ordem open_database aplica os scripts nesta etapa?

- **A.** Índice das listas, depois tabela de listas
- **B.** Tabela de tarefas, depois tabela de listas
- **C.** Tabela de listas, depois índice das listas

<details>
<summary>Ver resposta</summary>

**C.** O índice depende da tabela. A função executa os scripts na ordem declarada nos include_str!.

</details>

### 2. Por que delete_list usa o helper connect()?

- **A.** Para ativar as chaves estrangeiras na conexão que executará o DELETE
- **B.** Para obter o ID da lista a partir do pool
- **C.** Para garantir que o DELETE retorne o nome da lista

<details>
<summary>Ver resposta</summary>

**A.** PRAGMA foreign_keys vale por conexão. Quando a tabela de tarefas for acrescentada, essa configuração permitirá a exclusão em cascata.

</details>

### 3. O que o teste com EXPLAIN QUERY PLAN verifica?

- **A.** Se o corpo JSON inclui name e id
- **B.** Se a consulta usa o índice composto e evita uma etapa extra de ordenação
- **C.** Se a consulta devolve a mesma quantidade de listas em todas as páginas

<details>
<summary>Ver resposta</summary>

**B.** O índice organiza as entradas por nome e ID. O teste procura seu nome no plano e verifica se há uma etapa separada de ordenação.

</details>
