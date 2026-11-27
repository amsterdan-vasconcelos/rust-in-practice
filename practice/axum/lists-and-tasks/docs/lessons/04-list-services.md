# 04 — Montagem dos serviços de listas

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Preencher o tipo genérico dos casos de uso
- Compartilhar o `toasty::Db` entre repositórios concretos

## Construção e decisões

ListServices escolhe TursoListRepository e monta os cinco casos de uso. O construtor cria um TursoListRepository e entrega um clone aos primeiros casos de uso. O último recebe o repositório original. Todos compartilham o mesmo `toasty::Db`. O teste comprova que criar pelo serviço grava uma lista no banco. O servidor ainda não existe.

## Comandos

Execute dentro do projeto de estudo, exceto cargo new, que roda na pasta que receberá o projeto.

Nenhuma dependência nova nesta aula.

## Arquivos completos

Substitua o conteúdo inteiro de cada arquivo indicado. Arquivos não listados permanecem como na aula anterior. Os testes fazem parte dos blocos; não acrescente uma segunda cópia deles. Todos os caminhos são relativos à raiz do projeto de estudo.

### `src/features/list/infra/mod.rs`

<!-- file: src/features/list/infra/mod.rs -->
```rust
pub mod repositories;
pub mod services;
```

### `src/features/list/infra/services.rs`

<!-- file: src/features/list/infra/services.rs -->
```rust
use toasty::Db;

use crate::features::list::app::usecases::{
    create_list::CreateList, delete_list::DeleteList, get_list::GetList, list_lists::ListLists,
    update_list::UpdateList,
};

use crate::features::list::infra::repositories::turso::turso_list_repository::TursoListRepository;

pub struct ListServices {
    pub create: CreateList<TursoListRepository>,
    pub get: GetList<TursoListRepository>,
    pub list: ListLists<TursoListRepository>,
    pub update: UpdateList<TursoListRepository>,
    pub delete: DeleteList<TursoListRepository>,
}

impl ListServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoListRepository::new(database);

        Self {
            create: CreateList::new(repository.clone()),
            get: GetList::new(repository.clone()),
            list: ListLists::new(repository.clone()),
            update: UpdateList::new(repository.clone()),
            delete: DeleteList::new(repository),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::features::list::infra::services::*;
    use crate::{
        features::list::domain::list_name::ListName,
        infra::database::turso::connection::open_database,
    };
    use toasty::sql;
    #[tokio::test]
    async fn creates_and_persists_a_list_through_services() {
        let database = open_database(":memory:").await.unwrap();
        let mut connection = crate::infra::database::turso::connection::connect(&database)
            .await
            .unwrap();
        let services = ListServices::new(database);
        let list = services
            .create
            .execute(ListName::try_from("Compras".to_owned()).unwrap())
            .await
            .unwrap();
        let rows = sql::query("SELECT name FROM lists WHERE id = ?1")
            .bind(list.id.to_string())
            .exec(&mut connection)
            .await
            .unwrap();
        assert_eq!(rows[0].as_record_unwrap()[0].as_str().unwrap(), "Compras");
    }
}
```

## Verificação antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **38 testes aprovados**.

Avisos de código ainda não usado podem aparecer antes de todas as bordas estarem conectadas; eles não representam testes com falha. Não esconda esses avisos com allow indiscriminado. O Clippy rigoroso é exigido sobre a versão completa.

## Exercício de compreensão

Diferencie o tipo genérico R da implementação concreta escolhida pelo serviço.
