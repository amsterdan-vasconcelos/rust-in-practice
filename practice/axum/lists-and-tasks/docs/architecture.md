# Arquitetura e mapa de arquivos

[Índice](README.md) · [Fluxos](request-flows.md) · [Testes](testing.md)

A organização por feature reúne o que pertence ao mesmo assunto. Dentro de cada feature, domain contém os valores válidos e entidades; app contém contratos e casos de uso; infra escolhe HTTP, banco e montagem concreta. A infraestrutura global contém mecanismos utilizados pelas duas features. shared contém paginação que não conhece transporte nem persistência.

## Direção das dependências

```mermaid
flowchart LR
    Main[main e AppState] --> Services[infra/services de cada feature]
    Services --> Cases[app/usecases]
    Services --> SQLite[infra/repositories/sqlite da feature]
    HTTP[infra/http da feature] --> Cases
    HTTP --> Adapters[infra/http global]
    Cases --> Traits[app/interfaces]
    Cases --> Domain[domain]
    Cases --> Shared[shared/pagination]
    SQLite --> Traits
    SQLite --> Domain
    SQLite --> DB[infra/database/sqlite]
```

A trait está em app: ela declara o que o caso de uso precisa. O adaptador SQLite implementa essa trait; o caso de uso não importa SQLite. A aplicação e o domínio não importam Axum, serde, SQLx ou SQLite. thiserror e uuid são auxiliares usados nos valores e erros Rust, sem escolher HTTP ou banco. Tokio aparece nos testes async da aplicação, não no código dos seus casos de uso.

Há uma dependência explícita entre features: Task contém ListId. Isso representa o vínculo do negócio. Não existe uma promessa de isolamento total entre list e task.

## Árvore atual de src/

```text
src/
├── app/
│   ├── mod.rs
│   ├── router.rs
│   └── tests/
│       ├── errors.rs
│       ├── lists/
│       │   ├── creation.rs
│       │   ├── deletes.rs
│       │   ├── listing.rs
│       │   ├── mod.rs
│       │   └── updates.rs
│       ├── mod.rs
│       ├── pagination/
│       │   ├── mod.rs
│       │   ├── pages.rs
│       │   ├── support.rs
│       │   └── validation.rs
│       ├── support.rs
│       └── tasks/
│           ├── creation.rs
│           ├── deletes.rs
│           ├── listing.rs
│           ├── mod.rs
│           └── updates.rs
├── app_state.rs
├── features/
│   ├── list/
│   │   ├── app/
│   │   │   ├── interfaces/
│   │   │   │   ├── list_repository.rs
│   │   │   │   └── mod.rs
│   │   │   ├── mod.rs
│   │   │   └── usecases/
│   │   │       ├── create_list.rs
│   │   │       ├── delete_list.rs
│   │   │       ├── get_list.rs
│   │   │       ├── list_lists.rs
│   │   │       ├── mod.rs
│   │   │       ├── tests/
│   │   │       │   ├── create_list.rs
│   │   │       │   ├── delete_list.rs
│   │   │       │   ├── get_list.rs
│   │   │       │   ├── list_lists.rs
│   │   │       │   ├── mod.rs
│   │   │       │   ├── support.rs
│   │   │       │   └── update_list.rs
│   │   │       └── update_list.rs
│   │   ├── domain/
│   │   │   ├── list.rs
│   │   │   ├── list_id.rs
│   │   │   ├── list_name.rs
│   │   │   ├── mod.rs
│   │   │   └── tests/
│   │   │       ├── list_id.rs
│   │   │       ├── list_name.rs
│   │   │       └── mod.rs
│   │   ├── infra/
│   │   │   ├── http/
│   │   │   │   ├── create_list.rs
│   │   │   │   ├── delete_list.rs
│   │   │   │   ├── error.rs
│   │   │   │   ├── get_list.rs
│   │   │   │   ├── list_lists.rs
│   │   │   │   ├── list_response.rs
│   │   │   │   ├── mod.rs
│   │   │   │   ├── routes.rs
│   │   │   │   └── update_list.rs
│   │   │   ├── mod.rs
│   │   │   ├── repositories/
│   │   │   │   ├── mod.rs
│   │   │   │   └── sqlite/
│   │   │   │       ├── delete_list.rs
│   │   │   │       ├── error.rs
│   │   │   │       ├── find_list.rs
│   │   │   │       ├── find_lists.rs
│   │   │   │       ├── list_row.rs
│   │   │   │       ├── mod.rs
│   │   │   │       ├── save_list.rs
│   │   │   │       ├── sqlite_list_repository.rs
│   │   │   │       ├── tests/
│   │   │   │       │   ├── deletes.rs
│   │   │   │       │   ├── mod.rs
│   │   │   │       │   ├── queries.rs
│   │   │   │       │   ├── query_plans.rs
│   │   │   │       │   ├── saves.rs
│   │   │   │       │   ├── support.rs
│   │   │   │       │   └── updates.rs
│   │   │   │       └── update_list.rs
│   │   │   └── services.rs
│   │   └── mod.rs
│   ├── mod.rs
│   └── task/
│       ├── app/
│       │   ├── interfaces/
│       │   │   ├── mod.rs
│       │   │   └── task_repository.rs
│       │   ├── mod.rs
│       │   └── usecases/
│       │       ├── create_task.rs
│       │       ├── delete_task.rs
│       │       ├── list_tasks.rs
│       │       ├── mod.rs
│       │       ├── tests/
│       │       │   ├── create_task.rs
│       │       │   ├── delete_task.rs
│       │       │   ├── list_tasks.rs
│       │       │   ├── mod.rs
│       │       │   ├── support.rs
│       │       │   └── update_task.rs
│       │       └── update_task.rs
│       ├── domain/
│       │   ├── mod.rs
│       │   ├── task.rs
│       │   ├── task_description.rs
│       │   ├── task_id.rs
│       │   ├── task_name.rs
│       │   └── tests/
│       │       ├── mod.rs
│       │       ├── task_description.rs
│       │       ├── task_id.rs
│       │       └── task_name.rs
│       ├── infra/
│       │   ├── http/
│       │   │   ├── create_task.rs
│       │   │   ├── delete_task.rs
│       │   │   ├── error.rs
│       │   │   ├── list_tasks.rs
│       │   │   ├── mod.rs
│       │   │   ├── routes.rs
│       │   │   ├── task_response.rs
│       │   │   └── update_task.rs
│       │   ├── mod.rs
│       │   ├── repositories/
│       │   │   ├── mod.rs
│       │   │   └── sqlite/
│       │   │       ├── delete_task.rs
│       │   │       ├── error.rs
│       │   │       ├── find_tasks_by_list.rs
│       │   │       ├── mod.rs
│       │   │       ├── save_task.rs
│       │   │       ├── sqlite_task_repository.rs
│       │   │       ├── task_row.rs
│       │   │       ├── tests/
│       │   │       │   ├── deletes.rs
│       │   │       │   ├── mod.rs
│       │   │       │   ├── queries.rs
│       │   │       │   ├── query_plans.rs
│       │   │       │   ├── saves.rs
│       │   │       │   ├── support.rs
│       │   │       │   └── updates.rs
│       │   │       └── update_task.rs
│       │   └── services.rs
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
│   ├── http/
│   │   ├── error.rs
│   │   ├── json.rs
│   │   ├── mod.rs
│   │   ├── pagination.rs
│   │   ├── path.rs
│   │   └── tests/
│   │       ├── error.rs
│   │       ├── json.rs
│   │       ├── mod.rs
│   │       └── path.rs
│   └── mod.rs
├── main.rs
└── shared/
    ├── mod.rs
    ├── pagination.rs
    └── tests/
        ├── mod.rs
        └── pagination.rs
```

## Responsabilidade dos principais pontos

| Caminho relativo à API | Responsabilidade |
| --- | --- |
| [src/main.rs](../src/main.rs) | Abrir todo.db, criar estado/router e servir em 127.0.0.1:3000 |
| [src/app_state.rs](../src/app_state.rs) | Agrupar Arc<ListServices> e Arc<TaskServices>; Clone compartilha serviços |
| [src/app/mod.rs](../src/app/mod.rs) | Declarar os módulos router e tests |
| [src/app/router.rs](../src/app/router.rs) | Compor as duas features, health e fallbacks |
| [src/app/tests/mod.rs](../src/app/tests/mod.rs) | Declarar testes HTTP por assunto, sem montar fixtures nesse arquivo |
| features/*/domain | Newtypes com campos internos privados e entidades com campos tipados |
| features/*/app/interfaces | Traits e categorias de falha de persistência |
| features/*/app/usecases | Orquestração com um repositório genérico R |
| features/*/infra/services.rs | Seleção do repositório concreto e montagem dos casos de uso |
| features/*/infra/http | DTOs de request/response, handlers, rotas e conversões de erro da feature |
| features/*/infra/repositories/sqlite | Mapeadores de linhas do SQLx, SQL parametrizado, implementação da trait e conversões de erro do driver |
| [src/infra/http](../src/infra/http/mod.rs) | ApiJson, ApiPath, ApiPagination, PageResponse e ApiError |
| [src/infra/database/sqlite/connection.rs](../src/infra/database/sqlite/connection.rs) | Abertura e configuração de cada conexão |
| [src/shared/pagination.rs](../src/shared/pagination.rs) | Validação de limites e construção de Page<T> |

## Organização de módulos e imports

Quando um módulo possui subarquivos, seu ponto de entrada é mod.rs dentro da pasta: app/mod.rs, app/tests/mod.rs, app/tests/pagination/mod.rs e infra/database/sqlite/mod.rs. Um módulo simples pode continuar em um arquivo, como shared/pagination.rs. Um pequeno bloco #[cfg(test)] inline não exige criar uma pasta só para ele.

Agrupe os imports internos em um único `use crate::...` por escopo. list_routes e task_routes são aliases para os módulos de rotas, deixando a composição legível sem conflito entre as funções router.

Nesta API usamos pub para simplificar a aula, em vez de pub(crate). Isso não torna os campos internos dos newtypes públicos. Nas operações dos repositórios SQLite, as funções usam `pub` dentro de módulos privados declarados com `mod`. Os imports dos modelos de linha partem de `crate::`. Os helpers de teste ficam em módulos privados e usam `pub` para que os módulos de teste vizinhos possam chamá-los. O projeto continua binário: não há lib.rs nem contrato de biblioteca publicado para outras crates.

## Montagem e compartilhamento

AppState é clonável porque seus campos são Arc. Os serviços montam casos de uso com tipos concretos, por exemplo CreateTask<SqliteTaskRepository>. Cada serviço cria um repositório concreto e o clona para os casos de uso. Todos os clones compartilham o mesmo `SqlitePool`. Ao abrir uma conexão, o pool garante que as chaves estrangeiras estejam ativas.

A composição fica na borda. Nenhum caso de uso precisa descobrir AppState, porta TCP ou caminho de arquivo. Leia o [fluxo completo](request-flows.md) antes de usar a árvore como roteiro de execução: a árvore representa responsabilidades, não uma ordem automática de chamadas.
