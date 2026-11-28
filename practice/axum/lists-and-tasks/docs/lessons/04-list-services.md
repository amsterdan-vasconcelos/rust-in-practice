# 06 — Montagem dos serviços de listas

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Preencher o tipo genérico dos casos de uso
- Compartilhar o `toasty::Db` entre repositórios concretos

## Construção e decisões

ListServices escolhe TursoListRepository e monta os cinco casos de uso. O construtor cria um TursoListRepository e entrega um clone aos primeiros casos de uso. O último recebe o repositório original. Todos compartilham o mesmo `toasty::Db`. O teste comprova que criar pelo serviço grava uma lista no banco. O servidor ainda não existe.

## Comandos

Execute os comandos na pasta `lists-and-tasks`.

Nenhuma dependência nova nesta aula.

## Arquivos completos

Substitua o conteúdo inteiro de cada arquivo indicado. Arquivos não listados permanecem como na aula anterior. Os testes fazem parte dos blocos; não acrescente uma segunda cópia deles. Todos os caminhos são relativos à raiz do projeto de estudo.

### `src/features/list/infra/mod.rs`

<!-- file: src/features/list/infra/mod.rs -->
```rust
pub mod repositories;
pub mod services;
```

A infraestrutura passa a expor `services` ao lado de `repositories` para que o estado HTTP possa instanciar `ListServices`.

### `src/features/list/infra/services.rs`

<!-- file: src/features/list/infra/services.rs -->
```rust
use toasty::Db;

use crate::features::list::{
    app::usecases::{
        create_list::CreateList, delete_list::DeleteList, get_list::GetList, list_lists::ListLists,
        update_list::UpdateList,
    },
    infra::repositories::turso::turso_list_repository::TursoListRepository,
};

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
    use crate::{
        features::list::{domain::list_name::ListName, infra::services::*},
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

`ListServices::new` cria um repositório Turso e distribui clones do handle entre os casos de uso. O teste cria uma lista pelo serviço e consulta a mesma base para confirmar que o nome validado foi persistido.

## Verificação antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **38 testes aprovados**.

Avisos de código ainda não usado podem aparecer antes de todas as bordas estarem conectadas; eles não representam testes com falha. Não esconda esses avisos com allow indiscriminado. O Clippy rigoroso é exigido sobre a versão completa.

## Confira sua compreensão

Escolha uma alternativa por pergunta. Depois, abra a resposta para conferir seu raciocínio.

### 1. O que ListServices::new recebe para montar os casos de uso?

- **A.** Uma requisição HTTP completa
- **B.** Um handle Db para montar o repositório Turso
- **C.** Um vetor com todas as listas armazenadas

<details>
<summary>Ver resposta</summary>

**B.** O construtor recebe o Db, cria o adaptador e entrega handles do repositório aos casos de uso.

</details>

### 2. O que acontece quando o repositório Turso é clonado para outro caso de uso?

- **A.** A tabela é duplicada em memória
- **B.** O novo serviço precisa aplicar todas as migrações de novo
- **C.** Os dois serviços continuam usando a mesma base

<details>
<summary>Ver resposta</summary>

**C.** O clone compartilha o handle subjacente do banco e seu pool de conexões.

</details>

### 3. O que o teste creates_and_persists_a_list_through_services confere?

- **A.** Que a lista criada pelo serviço foi gravada no banco
- **B.** Que um POST retorna 201 e Content-Type JSON
- **C.** Que o router pode abrir uma porta TCP

<details>
<summary>Ver resposta</summary>

**A.** O teste cria a lista pelo serviço e consulta o Turso para conferir o valor persistido.

</details>
