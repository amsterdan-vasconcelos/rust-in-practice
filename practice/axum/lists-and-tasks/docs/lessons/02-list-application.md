# 04 — Contratos, casos de uso e paginação sem frameworks

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Criar os tipos compartilhados de paginação
- Definir o contrato do repositório de listas
- Implementar e testar os cinco casos de uso com um repositório em memória

## 1. Prepare o módulo compartilhado

A paginação vai servir para listas e tarefas. Comece por `shared` para que as duas features possam usar os mesmos tipos.

### Crie a pasta

Na raiz de `lists-and-tasks`, rode o comando abaixo.

```bash
mkdir -p src/shared
```

`mkdir -p` prepara `src/shared` e cria as pastas pais que estiverem faltando.

Declare `shared` em `main.rs` e `pagination` no módulo compartilhado. O `pub` permite que outros módulos do projeto acessem `pagination`.

### `src/main.rs`

<!-- file: src/main.rs -->
```rust
mod features;
mod shared;

fn main() {}
```

O novo `mod shared;` registra o código comum na raiz. `features` continua disponível para declarar os módulos de listas e tarefas.

### `src/shared/mod.rs`

```rust
pub mod pagination;
```

Exponha `pagination` para que os contratos e os casos de uso de ambas as features possam importar `Pagination` e `Page`.

## 2. Implemente a paginação

Com os módulos declarados, implemente `Pagination` para validar o limite e guardar o deslocamento. A busca pede um registro a mais que o limite. Se esse item chegar, `Page` marca `has_more` e retira o item extra da resposta.

### `src/shared/pagination.rs`

<!-- file: src/shared/pagination.rs -->
```rust
use thiserror::Error;

#[derive(Debug, Clone, Copy)]
pub struct Pagination {
    limit: u32,
    offset: u32,
}

#[derive(Debug, Error)]
#[error("limit deve estar entre 1 e 100")]
pub struct PaginationError;

impl Pagination {
    pub const DEFAULT_LIMIT: u32 = 50;
    pub const MAX_LIMIT: u32 = 100;

    pub fn new(limit: u32, offset: u32) -> Result<Self, PaginationError> {
        if !(1..=Self::MAX_LIMIT).contains(&limit) {
            return Err(PaginationError);
        }
        Ok(Self { limit, offset })
    }

    pub fn limit(self) -> u32 {
        self.limit
    }

    pub fn offset(self) -> u32 {
        self.offset
    }

    pub fn fetch_limit(self) -> u32 {
        self.limit + 1
    }
}

impl Default for Pagination {
    fn default() -> Self {
        Self {
            limit: Self::DEFAULT_LIMIT,
            offset: 0,
        }
    }
}

#[derive(Debug)]
pub struct Page<T> {
    pub items: Vec<T>,
    pub pagination: Pagination,
    pub has_more: bool,
}

impl<T> Page<T> {
    pub fn from_fetched(mut items: Vec<T>, pagination: Pagination) -> Self {
        let has_more = items.len() > pagination.limit() as usize;
        items.truncate(pagination.limit() as usize);
        Self {
            items,
            pagination,
            has_more,
        }
    }
}
```

O cálculo do limite de busca pertence à aplicação. O teste do helper consegue verificar has_more sem receber uma requisição HTTP.

## 3. Teste a paginação

Com a paginação pronta, confira as bordas de `limit` e o cálculo de `has_more` antes de entrar na feature de listas.

```bash
mkdir -p src/shared/tests
```

A pasta reúne os testes do código compartilhado.

### `src/shared/mod.rs`

<!-- file: src/shared/mod.rs -->
```rust
pub mod pagination;

#[cfg(test)]
mod tests;
```

Declare `tests` com `#[cfg(test)]` para incluir a suíte no Cargo.

### `src/shared/tests/mod.rs`

<!-- file: src/shared/tests/mod.rs -->
```rust
mod pagination;
```

Registre os cenários de paginação.

### `src/shared/tests/pagination.rs`

<!-- file: src/shared/tests/pagination.rs -->
```rust
use crate::shared::pagination::*;

#[test]
fn rejects_limits_outside_supported_range() {
    for limit in [0, 101, u32::MAX] {
        assert!(
            Pagination::new(limit, 0).is_err(),
            "limite inválido aceito: {limit}"
        );
    }
}

#[test]
fn accepts_boundary_limits_and_preserves_maximum_offset() {
    for limit in [1, 50, 100] {
        let pagination = Pagination::new(limit, u32::MAX).expect("a paginação deveria ser válida");
        assert_eq!(pagination.limit(), limit);
        assert_eq!(pagination.fetch_limit(), limit + 1);
        assert_eq!(pagination.offset(), u32::MAX);
    }
}

#[test]
fn defaults_to_fifty_items_starting_at_zero() {
    let pagination = Pagination::default();
    assert_eq!(pagination.limit(), 50);
    assert_eq!(pagination.offset(), 0);
    assert_eq!(pagination.fetch_limit(), 51);
}

#[test]
fn extra_record_marks_next_page_and_is_removed_from_items() {
    let pagination = Pagination::new(2, 3).unwrap();
    let page = Page::from_fetched(vec![10, 20, 30], pagination);
    assert_eq!(page.items, [10, 20]);
    assert!(page.has_more);
    assert_eq!(page.pagination.limit(), 2);
    assert_eq!(page.pagination.offset(), 3);
}

#[test]
fn empty_partial_and_exact_pages_have_no_next_page() {
    let pagination = Pagination::new(2, 3).unwrap();
    for items in [vec![], vec![10], vec![10, 20]] {
        let page = Page::from_fetched(items.clone(), pagination);
        assert_eq!(page.items, items);
        assert!(
            !page.has_more,
            "não deveria haver próxima página: {items:?}"
        );
        assert_eq!(page.pagination.limit(), 2);
        assert_eq!(page.pagination.offset(), 3);
    }
}
```

Os testes verificam limites inválidos, valores de borda, o padrão e o caso em que a linha extra indica uma próxima página.

### Rode os testes desta etapa

Na raiz de `lists-and-tasks`, execute o comando.

```bash
cargo test shared::tests::pagination
```

O filtro seleciona os testes deste módulo. Espere **5 testes aprovados**.

## 4. Defina a interface do repositório de listas

Com a paginação pronta, defina o que a aplicação precisa do repositório de listas. O contrato usa `Pagination` para informar quantos registros buscar e quantos pular.

### Crie a pasta

Na raiz do projeto, crie `interfaces`. A opção `-p` também cria a pasta `app`.

```bash
mkdir -p src/features/list/app/interfaces
```

`mkdir -p` prepara `src/features/list/app/interfaces` e cria as pastas pais que estiverem faltando.

Declare os módulos do pai até o arquivo do contrato. Por enquanto, `app/mod.rs` declara apenas `interfaces`.

### `src/features/list/mod.rs`

<!-- file: src/features/list/mod.rs -->
```rust
pub mod app;
pub mod domain;
```

O novo módulo `app` reúne a camada de aplicação ao lado do domínio já construído.

### `src/features/list/app/mod.rs`

```rust
pub mod interfaces;
```

Nesta versão, `interfaces` é a única parte da aplicação registrada. É onde o contrato do repositório será declarado.

### `src/features/list/app/interfaces/mod.rs`

<!-- file: src/features/list/app/interfaces/mod.rs -->
```rust
pub mod list_repository;
```

A declaração torna a trait `ListRepository` acessível aos casos de uso e aos adaptadores.

Implemente o contrato com as cinco operações. `Result` separa a falha de persistência da resposta da operação. Na busca por ID, `Option` indica se a lista foi encontrada.

### `src/features/list/app/interfaces/list_repository.rs`

<!-- file: src/features/list/app/interfaces/list_repository.rs -->
```rust
use crate::{
    features::list::domain::{list::List, list_id::ListId, list_name::ListName},
    shared::pagination::Pagination,
};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum ListRepositoryError {
    #[error("o repositório de listas está temporariamente ocupado")]
    Busy,

    #[error("uma restrição de persistência foi violada")]
    ConstraintViolation,

    #[error("não foi possível acessar o repositório de listas")]
    Persistence,
}

#[derive(Debug, PartialEq, Eq)]
pub enum UpdateListOutcome {
    Updated,
    NotFound,
}

#[derive(Debug, PartialEq, Eq)]
pub enum DeleteListOutcome {
    Deleted,
    NotFound,
}

pub trait ListRepository {
    async fn save(&self, list: &List) -> Result<(), ListRepositoryError>;

    /// Retorna até limit + 1 registros para detectar a existência de outra página.
    async fn find_all(&self, pagination: Pagination) -> Result<Vec<List>, ListRepositoryError>;

    async fn find_by_id(&self, id: ListId) -> Result<Option<List>, ListRepositoryError>;

    async fn update_name(
        &self,
        id: ListId,
        name: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError>;

    async fn delete(&self, id: ListId) -> Result<DeleteListOutcome, ListRepositoryError>;
}
```

Na atualização e na exclusão, NotFound representa uma operação válida sobre um ID ausente. Um erro de acesso ao banco segue por Err.

## 5. Declare os módulos dos casos de uso

Com o contrato pronto, prepare a pasta e declare os cinco casos de uso que vão chamá-lo.

### Crie a pasta

Na raiz do projeto, crie a pasta dos casos de uso.

```bash
mkdir -p src/features/list/app/usecases
```

`mkdir -p` prepara `src/features/list/app/usecases` e cria as pastas pais que estiverem faltando.

Agora substitua `app/mod.rs` pela versão que declara `interfaces` e `usecases`. O `mod.rs` de `usecases` declara cada operação em seu próprio arquivo.

### `src/features/list/app/mod.rs`

<!-- file: src/features/list/app/mod.rs -->
```rust
pub mod interfaces;
pub mod usecases;
```

Esta versão mantém `interfaces` e expõe `usecases` para que a infraestrutura possa montar os serviços mais adiante.

### `src/features/list/app/usecases/mod.rs`

```rust
pub mod create_list;
pub mod delete_list;
pub mod get_list;
pub mod list_lists;
pub mod update_list;
```

Os serviços vão acessar os cinco casos de uso por esses módulos.

## 6. Implemente criação e busca

Com os módulos declarados, escreva as duas primeiras operações. Uma cria a lista e a outra pede seu ID ao repositório.

### `src/features/list/app/usecases/create_list.rs`

<!-- file: src/features/list/app/usecases/create_list.rs -->
```rust
use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId, list_name::ListName},
};

pub struct CreateList<R> {
    repository: R,
}

impl<R: ListRepository> CreateList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, name: ListName) -> Result<List, ListRepositoryError> {
        let list = List {
            id: ListId::new(),
            name,
        };

        self.repository.save(&list).await?;

        Ok(list)
    }
}
```

O caso de uso recebe um ListName já validado. Ele cria uma identidade nova antes de chamar save. O teste pode observar o que foi guardado sem abrir o banco.

### `src/features/list/app/usecases/get_list.rs`

<!-- file: src/features/list/app/usecases/get_list.rs -->
```rust
use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError},
    domain::{list::List, list_id::ListId},
};

pub struct GetList<R> {
    repository: R,
}

impl<R: ListRepository> GetList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: ListId) -> Result<Option<List>, ListRepositoryError> {
        self.repository.find_by_id(id).await
    }
}
```

O caso de uso repassa o ID ao repositório. A consulta pode retornar None quando nenhum registro corresponde ao ID.

## 7. Implemente a listagem

Com a busca por ID pronta, implemente a listagem. Ela usa a paginação que preparamos em `shared`.

### `src/features/list/app/usecases/list_lists.rs`

<!-- file: src/features/list/app/usecases/list_lists.rs -->
```rust
use crate::{
    features::list::{
        app::interfaces::list_repository::{ListRepository, ListRepositoryError},
        domain::list::List,
    },
    shared::pagination::{Page, Pagination},
};

pub struct ListLists<R> {
    repository: R,
}

impl<R: ListRepository> ListLists<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, pagination: Pagination) -> Result<Page<List>, ListRepositoryError> {
        Ok(Page::from_fetched(
            self.repository.find_all(pagination).await?,
            pagination,
        ))
    }
}
```

`ListLists` passa a paginação ao repositório e entrega os registros a `Page::from_fetched`. O teste com deslocamento verifica se o primeiro item foi pulado e se o registro extra marca `has_more`.

## 8. Implemente atualização e exclusão

Com as consultas prontas, implemente a atualização do nome e a exclusão. O contrato diferencia uma operação aplicada de um ID ausente.

### `src/features/list/app/usecases/update_list.rs`

<!-- file: src/features/list/app/usecases/update_list.rs -->
```rust
use crate::features::list::{
    app::interfaces::list_repository::{ListRepository, ListRepositoryError, UpdateListOutcome},
    domain::{list::List, list_id::ListId, list_name::ListName},
};

pub struct UpdateList<R> {
    repository: R,
}

impl<R: ListRepository> UpdateList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        id: ListId,
        name: ListName,
    ) -> Result<Option<List>, ListRepositoryError> {
        match self.repository.update_name(id, &name).await? {
            UpdateListOutcome::Updated => Ok(Some(List { id, name })),
            UpdateListOutcome::NotFound => Ok(None),
        }
    }
}
```

`UpdateList` devolve a lista com o mesmo ID e o novo nome após `Updated`. Se o repositório devolver `NotFound`, o caso de uso entrega `None`. Os testes cobrem essas duas saídas e a falha de persistência.

### `src/features/list/app/usecases/delete_list.rs`

<!-- file: src/features/list/app/usecases/delete_list.rs -->
```rust
use crate::features::list::{
    app::interfaces::list_repository::{DeleteListOutcome, ListRepository, ListRepositoryError},
    domain::list_id::ListId,
};

pub struct DeleteList<R> {
    repository: R,
}

impl<R: ListRepository> DeleteList<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        self.repository.delete(id).await
    }
}
```

`DeleteList` repassa o ID e devolve o resultado do repositório. Os testes conferem a remoção, o retorno `NotFound` para um ID ausente e a propagação de um erro técnico.

## 9. Declare os testes assíncronos

Com os cinco casos de uso implementados, prepare a suíte assíncrona e as implementações de teste do contrato.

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

[dev-dependencies]
tokio = { version = "1", features = ["macros", "rt"] }
```

A feature `macros` do Tokio libera `#[tokio::test]`, que inicia um runtime para executar a função assíncrona. A feature `rt` fornece o runtime de uma thread que `#[tokio::test]` usa por padrão. A feature `v4` do `uuid` continua habilitada para gerar IDs aleatórios.

```bash
mkdir -p src/features/list/app/usecases/tests
```

A pasta vai receber os cenários e o apoio compartilhado.

### `src/features/list/app/usecases/mod.rs`

<!-- file: src/features/list/app/usecases/mod.rs -->
```rust
pub mod create_list;
pub mod delete_list;
pub mod get_list;
pub mod list_lists;
pub mod update_list;

#[cfg(test)]
mod tests;
```

Acrescente o módulo `tests` ao fim do arquivo para compilar a suíte apenas em `cargo test`.

### `src/features/list/app/usecases/tests/mod.rs`

<!-- file: src/features/list/app/usecases/tests/mod.rs -->
```rust
mod create_list;
mod delete_list;
mod get_list;
mod list_lists;
mod support;
mod update_list;
```

Registre os cinco arquivos de cenários e `support` antes de implementá-los.

## 10. Monte o repositório em memória

Com os arquivos de teste declarados, monte as implementações de apoio que os casos de uso vão receber.

### `src/features/list/app/usecases/tests/support.rs`

<!-- file: src/features/list/app/usecases/tests/support.rs -->
```rust
use std::sync::{Arc, Mutex};

use crate::{
    features::list::{
        app::interfaces::list_repository::{
            DeleteListOutcome, ListRepository, ListRepositoryError, UpdateListOutcome,
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    shared::pagination::Pagination,
};

#[derive(Clone, Default)]
pub struct InMemoryListRepository {
    pub lists: Arc<Mutex<Vec<List>>>,
}

impl ListRepository for InMemoryListRepository {
    async fn save(&self, list: &List) -> Result<(), ListRepositoryError> {
        let mut lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");

        lists.push(list.clone());

        Ok(())
    }

    async fn find_all(&self, pagination: Pagination) -> Result<Vec<List>, ListRepositoryError> {
        let lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        let mut sorted: Vec<_> = lists.iter().collect();
        sorted.sort_by(|left, right| {
            (left.name.as_str(), left.id.to_string())
                .cmp(&(right.name.as_str(), right.id.to_string()))
        });
        Ok(sorted
            .into_iter()
            .skip(pagination.offset() as usize)
            .take(pagination.fetch_limit() as usize)
            .cloned()
            .collect())
    }

    async fn find_by_id(&self, id: ListId) -> Result<Option<List>, ListRepositoryError> {
        let lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        Ok(lists.iter().find(|list| list.id == id).cloned())
    }

    async fn update_name(
        &self,
        id: ListId,
        name: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        let mut lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        let Some(list) = lists.iter_mut().find(|list| list.id == id) else {
            return Ok(UpdateListOutcome::NotFound);
        };
        list.name = name.clone();
        Ok(UpdateListOutcome::Updated)
    }

    async fn delete(&self, id: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        let mut lists = self
            .lists
            .lock()
            .expect("a trava do repositório de teste não deveria estar envenenada");
        let Some(index) = lists.iter().position(|list| list.id == id) else {
            return Ok(DeleteListOutcome::NotFound);
        };
        lists.remove(index);
        Ok(DeleteListOutcome::Deleted)
    }
}

pub struct FailingListRepository;

impl ListRepository for FailingListRepository {
    async fn find_all(&self, _: Pagination) -> Result<Vec<List>, ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }

    async fn find_by_id(&self, _: ListId) -> Result<Option<List>, ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }

    async fn update_name(
        &self,
        _: ListId,
        _: &ListName,
    ) -> Result<UpdateListOutcome, ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }

    async fn delete(&self, _: ListId) -> Result<DeleteListOutcome, ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }

    async fn save(&self, _list: &List) -> Result<(), ListRepositoryError> {
        Err(ListRepositoryError::Persistence)
    }
}
```

O repositório em memória guarda listas em `Arc<Mutex<Vec<List>>>`. `repository.clone()` permite passar um valor ao caso de uso e manter outro acesso ao vetor no teste. `FailingListRepository` sempre devolve uma falha de persistência para testar como a aplicação a propaga.

## 11. Teste criação e busca

Com o repositório de apoio pronto, use os cenários abaixo para verificar a operação e seus resultados possíveis.

### `src/features/list/app/usecases/tests/create_list.rs`

<!-- file: src/features/list/app/usecases/tests/create_list.rs -->
```rust
use crate::features::list::{
    app::{
        interfaces::list_repository::ListRepositoryError,
        usecases::{
            create_list::CreateList,
            tests::support::{FailingListRepository, InMemoryListRepository},
        },
    },
    domain::list_name::ListName,
};

#[tokio::test]
async fn creates_a_list_with_a_valid_name() {
    let repository = InMemoryListRepository::default();
    let usecase = CreateList::new(repository.clone());

    let list = usecase
        .execute(
            ListName::try_from("  Compras  ".to_string())
                .expect("o nome de teste deveria ser válido"),
        )
        .await
        .expect("a criação da lista deveria funcionar");

    assert_eq!(list.name.as_str(), "Compras");

    let saved_lists = repository
        .lists
        .lock()
        .expect("a trava do repositório de teste deveria estar disponível");

    assert_eq!(saved_lists.len(), 1);
    assert_eq!(saved_lists[0].id, list.id);
    assert_eq!(saved_lists[0].name, list.name);
}

#[tokio::test]
async fn propagates_repository_failure() {
    let usecase = CreateList::new(FailingListRepository);

    let result = usecase
        .execute(
            ListName::try_from("Compras".to_string()).expect("o nome de teste deveria ser válido"),
        )
        .await;

    assert!(matches!(result, Err(ListRepositoryError::Persistence)));
}
```

A criação valida o resultado e confere a lista armazenada no repositório em memória. O segundo cenário usa o repositório que falha para conferir a propagação do erro.

### `src/features/list/app/usecases/tests/get_list.rs`

<!-- file: src/features/list/app/usecases/tests/get_list.rs -->
```rust
use crate::features::list::{
    app::{
        interfaces::list_repository::{ListRepository, ListRepositoryError},
        usecases::{
            get_list::GetList,
            tests::support::{FailingListRepository, InMemoryListRepository},
        },
    },
    domain::{list::List, list_id::ListId, list_name::ListName},
};

#[tokio::test]
async fn returns_existing_list() {
    let repository = InMemoryListRepository::default();
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a preparação deveria salvar a lista");
    let usecase = GetList::new(repository);
    let found = usecase
        .execute(list.id)
        .await
        .expect("a busca deveria funcionar")
        .expect("a lista salva deveria existir");
    assert_eq!(found.id, list.id);
    assert_eq!(found.name, list.name);
}

#[tokio::test]
async fn returns_none_for_missing_id() {
    let usecase = GetList::new(InMemoryListRepository::default());
    assert!(
        usecase
            .execute(ListId::new())
            .await
            .expect("a busca por ID inexistente deveria funcionar")
            .is_none()
    );
}

#[tokio::test]
async fn propagates_repository_failure() {
    let result = GetList::new(FailingListRepository)
        .execute(ListId::new())
        .await;
    assert!(matches!(result, Err(ListRepositoryError::Persistence)));
}
```

Os cenários cobrem um ID salvo, um ID ausente e um erro técnico. Um ID ausente produz `Ok(None)`.

## 12. Teste a listagem

Com o repositório de apoio pronto, use os cenários abaixo para verificar a operação e seus resultados possíveis.

### `src/features/list/app/usecases/tests/list_lists.rs`

<!-- file: src/features/list/app/usecases/tests/list_lists.rs -->
```rust
use crate::{
    features::list::{
        app::{
            interfaces::list_repository::{ListRepository, ListRepositoryError},
            usecases::{
                list_lists::ListLists,
                tests::support::{FailingListRepository, InMemoryListRepository},
            },
        },
        domain::{list::List, list_id::ListId, list_name::ListName},
    },
    shared::pagination::Pagination,
};

#[tokio::test]
async fn returns_saved_lists() {
    let repository = InMemoryListRepository::default();
    let usecase = ListLists::new(repository.clone());
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Escola".to_string()).expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a preparação deveria salvar a lista");
    let lists = usecase
        .execute(Default::default())
        .await
        .expect("a listagem deveria funcionar");
    assert_eq!(lists.items.len(), 1);
    assert_eq!(lists.items[0].id, list.id);
}

#[tokio::test]
async fn returns_empty_when_no_lists_exist() {
    let usecase = ListLists::new(InMemoryListRepository::default());
    assert!(
        usecase
            .execute(Default::default())
            .await
            .expect("a consulta do repositório vazio deveria funcionar")
            .items
            .is_empty()
    );
}

#[tokio::test]
async fn propagates_repository_failure() {
    let result = ListLists::new(FailingListRepository)
        .execute(Pagination::default())
        .await;
    assert!(matches!(result, Err(ListRepositoryError::Persistence)));
}

#[tokio::test]
async fn applies_offset_and_detects_next_page() {
    let repository = InMemoryListRepository::default();
    let mut ids = Vec::new();
    for name in ["A", "B", "C"] {
        let list = List {
            id: ListId::new(),
            name: ListName::try_from(name.to_string()).unwrap(),
        };
        repository.save(&list).await.unwrap();
        ids.push(list.id);
    }
    let page = ListLists::new(repository.clone())
        .execute(Pagination::new(1, 1).unwrap())
        .await
        .unwrap();
    assert_eq!(page.items.len(), 1);
    assert_eq!(page.items[0].id, ids[1]);
    assert!(page.has_more);
    assert_eq!(page.pagination.limit(), 1);
    assert_eq!(page.pagination.offset(), 1);
}
```

As verificações cobrem a coleção vazia, dados salvos, falhas e o deslocamento da página. O cenário de paginação confere `has_more`.

## 13. Teste atualização e exclusão

Com o repositório de apoio pronto, use os cenários abaixo para verificar a operação e seus resultados possíveis.

### `src/features/list/app/usecases/tests/update_list.rs`

<!-- file: src/features/list/app/usecases/tests/update_list.rs -->
```rust
use crate::features::list::{
    app::{
        interfaces::list_repository::{ListRepository, ListRepositoryError},
        usecases::{
            tests::support::{FailingListRepository, InMemoryListRepository},
            update_list::UpdateList,
        },
    },
    domain::{list::List, list_id::ListId, list_name::ListName},
};

#[tokio::test]
async fn updates_existing_list_name() {
    let repository = InMemoryListRepository::default();
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string()).expect("o nome inicial deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a preparação deveria salvar a lista");
    let usecase = UpdateList::new(repository.clone());
    let updated = usecase
        .execute(
            list.id,
            ListName::try_from("  Escola  ".to_string()).expect("o novo nome deveria ser válido"),
        )
        .await
        .expect("a atualização deveria funcionar")
        .expect("a lista a atualizar deveria existir");
    assert_eq!(updated.name.as_str(), "Escola");
    let saved = repository
        .find_by_id(list.id)
        .await
        .expect("a consulta da lista atualizada deveria funcionar")
        .expect("a lista atualizada deveria existir");
    assert_eq!(saved.name, updated.name);
}

#[tokio::test]
async fn returns_none_for_missing_id() {
    let usecase = UpdateList::new(InMemoryListRepository::default());
    let name =
        ListName::try_from("Escola".to_string()).expect("o nome de teste deveria ser válido");
    assert!(
        usecase
            .execute(ListId::new(), name)
            .await
            .expect("a atualização de ID inexistente deveria retornar sem erro")
            .is_none()
    );
}

#[tokio::test]
async fn propagates_repository_failure() {
    let result = UpdateList::new(FailingListRepository)
        .execute(
            ListId::new(),
            ListName::try_from("Escola".to_string()).unwrap(),
        )
        .await;
    assert!(matches!(result, Err(ListRepositoryError::Persistence)));
}
```

A atualização confere a mudança no repositório, o ID ausente e a falha simulada.

### `src/features/list/app/usecases/tests/delete_list.rs`

<!-- file: src/features/list/app/usecases/tests/delete_list.rs -->
```rust
use crate::features::list::{
    app::{
        interfaces::list_repository::{DeleteListOutcome, ListRepository, ListRepositoryError},
        usecases::{
            delete_list::DeleteList,
            tests::support::{FailingListRepository, InMemoryListRepository},
        },
    },
    domain::{list::List, list_id::ListId, list_name::ListName},
};

#[tokio::test]
async fn deletes_existing_list() {
    let repository = InMemoryListRepository::default();
    let list = List {
        id: ListId::new(),
        name: ListName::try_from("Compras".to_string())
            .expect("o nome de teste deveria ser válido"),
    };
    repository
        .save(&list)
        .await
        .expect("a preparação deveria salvar a lista");
    let usecase = DeleteList::new(repository.clone());
    assert_eq!(
        usecase
            .execute(list.id)
            .await
            .expect("a exclusão deveria funcionar"),
        DeleteListOutcome::Deleted
    );
    assert!(
        repository
            .find_by_id(list.id)
            .await
            .expect("a consulta após a exclusão deveria funcionar")
            .is_none()
    );
}

#[tokio::test]
async fn returns_not_found_for_missing_id() {
    let usecase = DeleteList::new(InMemoryListRepository::default());
    assert_eq!(
        usecase
            .execute(ListId::new())
            .await
            .expect("a exclusão de ID inexistente deveria retornar sem erro"),
        DeleteListOutcome::NotFound
    );
}

#[tokio::test]
async fn propagates_repository_failure() {
    let result = DeleteList::new(FailingListRepository)
        .execute(ListId::new())
        .await;
    assert!(matches!(result, Err(ListRepositoryError::Persistence)));
}
```

A exclusão verifica o resultado do primeiro pedido, a repetição para o mesmo ID e a propagação de falhas.

## 14. Confira esta versão

Com os arquivos desta aula no lugar, execute os comandos abaixo.

Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.

```bash
cargo fmt --check
```

`--check` pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.

```bash
cargo test
```

O resultado esperado é 25 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.

## 15. Confira os arquivos da aula

Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.

```text
lists-and-tasks/
├── Cargo.lock
├── Cargo.toml
└── src/
    ├── features/
    │   └── list/
    │       ├── app/
    │       │   ├── interfaces/
    │       │   │   ├── list_repository.rs
    │       │   │   └── mod.rs
    │       │   ├── mod.rs
    │       │   └── usecases/
    │       │       ├── create_list.rs
    │       │       ├── delete_list.rs
    │       │       ├── get_list.rs
    │       │       ├── list_lists.rs
    │       │       ├── mod.rs
    │       │       ├── tests/
    │       │       │   ├── create_list.rs
    │       │       │   ├── delete_list.rs
    │       │       │   ├── get_list.rs
    │       │       │   ├── list_lists.rs
    │       │       │   ├── mod.rs
    │       │       │   ├── support.rs
    │       │       │   └── update_list.rs
    │       │       └── update_list.rs
    │       └── mod.rs
    ├── main.rs
    └── shared/
        ├── mod.rs
        ├── pagination.rs
        └── tests/
            ├── mod.rs
            └── pagination.rs
```

## 16. Confira sua compreensão

Com a aplicação testada, revise o contrato, a paginação e o papel do repositório em memória.

Escolha uma alternativa por pergunta. Depois, abra a resposta para conferir seu raciocínio.

### 1. O que ListLists devolve quando o repositório consulta com sucesso uma coleção vazia?

- **A.** Um erro de paginação
- **B.** Uma página vazia
- **C.** Um erro NotFound

<details>
<summary>Ver resposta</summary>

**B.** O caso de uso empacota a coleção em Page, inclusive quando ela não contém registros.

</details>

### 2. Com limit = 2, chegam três registros do repositório. O que Page::from_fetched devolve?

- **A.** Três itens e has_more = false
- **B.** Três itens e has_more = true
- **C.** Dois itens e has_more = true

<details>
<summary>Ver resposta</summary>

**C.** O registro extra sinaliza que há outra página. Só os dois itens pedidos ficam na resposta.

</details>

### 3. Por que os testes dos casos de uso recebem um repositório em memória?

- **A.** Para testar os resultados da aplicação com dados e falhas controlados
- **B.** Para confirmar que o SQLite usa o índice correto
- **C.** Para testar os status HTTP sem montar os casos de uso

<details>
<summary>Ver resposta</summary>

**A.** O repositório em memória implementa o mesmo contrato e permite testar a lógica da aplicação sem abrir o banco.

</details>
