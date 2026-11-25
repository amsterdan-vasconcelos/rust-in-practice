---
title: "Organização, Clippy e fechamento da versão"
description: "O CRUD está completo. Nesta aula, vamos conferir como ficaram os módulos e rodar as ferramentas de qualidade da API 01."
number: 11
total: 11
canonical: "/api-01/quality"
objectives:
  - "Localizar o router e os testes de cada operação"
  - "Entender duas sugestões do Clippy usadas na trilha"
  - "Conferir formatação, avisos e testes da API completa"
---

O CRUD está completo. Nesta aula, vamos conferir como ficaram os módulos e rodar as ferramentas de qualidade da API 01.

Todos os caminhos e comandos abaixo partem de `api_01`.

## 1. Leia a organização do HTTP {#1-leia-a-organizacao-do-http}
**Trecho de `src/app/mod.rs`**
```rust title="Rust"
pub mod router;

#[cfg(test)]
mod tests;
```
O `router.rs` monta as rotas. O `#[cfg(test)]` carrega `app/tests/mod.rs` quando compilamos os testes. Dentro dessa pasta, cada operação tem seu próprio arquivo e `support.rs` concentra as funções compartilhadas.
Essa estrutura já foi montada durante as aulas. Use os trechos desta revisão para acompanhar a leitura dos arquivos que você tem.
::: glossary
- {glossary cfg_test}
:::

## 2. Entenda duas sugestões do Clippy {#2-entenda-duas-sugestoes-do-clippy}
**Antes**
```rust title="Rust"
let mut repository = InMemoryTaskRepository::default();
repository.fail_on_save = true;
```
**Depois**
```rust title="Rust"
let repository = InMemoryTaskRepository {
    fail_on_save: true,
    ..Default::default()
};
```
Na segunda versão, inicializamos o campo que queremos mudar no próprio literal. `..Default::default()` preenche os demais campos com seus valores padrão. Essa é a forma usada nos testes da trilha.
::: glossary
- {glossary default}
:::
**Conversão de uma descrição opcional**
```rust title="Rust"
let description = description.map(|text| text.to_string());
```
`map` chama a função quando existe texto, transforma o `&str` em `String` e mantém o valor dentro de `Some`. Se o valor inicial for `None`, o resultado também é `None`.
::: glossary
- {glossary option}
- {glossary map}
- {glossary to_string}
:::

## 3. Confira o projeto {#3-confira-o-projeto}
```bash title="Terminal"
cargo fmt --check
cargo clippy --all-targets
cargo test
```
`cargo fmt --check` confere a formatação. O Clippy aponta padrões que podem ser melhorados. Com `--all-targets`, ele revisa também os arquivos de teste. `cargo test` executa esses testes.
A suíte completa deve ter **57 testes aprovados**. Você também pode consultar o [contrato HTTP](https://github.com/amsterdan-vasconcelos/learn-apis-axum/blob/main/docs/api_01/http-api.md) para experimentar as rotas com o servidor local.

## 4. Confira sua árvore de arquivos {#4-confira-sua-arvore-de-arquivos}
Sua árvore de arquivos deve ficar assim.
```text title="Exemplo"
learn-apis-axum/
└── api_01/
    ├── Cargo.lock
    ├── Cargo.toml
    ├── src/
    │   ├── app/
    │   │   ├── mod.rs
    │   │   ├── router.rs
    │   │   └── tests/
    │   │       ├── create_task.rs
    │   │       ├── delete_task.rs
    │   │       ├── list_tasks.rs
    │   │       ├── mod.rs
    │   │       ├── support.rs
    │   │       └── update_task.rs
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
    │   │       │       ├── delete_task.rs
    │   │       │       ├── list_tasks.rs
    │   │       │       ├── mod.rs
    │   │       │       ├── test_repository.rs
    │   │       │       └── update_task.rs
    │   │       ├── domain/
    │   │       │   ├── mod.rs
    │   │       │   └── task.rs
    │   │       ├── infra/
    │   │       │   ├── http/
    │   │       │   │   ├── create_task.rs
    │   │       │   │   ├── delete_task.rs
    │   │       │   │   ├── list_tasks.rs
    │   │       │   │   ├── mod.rs
    │   │       │   │   ├── routes.rs
    │   │       │   │   ├── task_response.rs
    │   │       │   │   └── update_task.rs
    │   │       │   ├── mod.rs
    │   │       │   ├── services.rs
    │   │       │   └── turso/
    │   │       │       ├── delete_task.rs
    │   │       │       ├── find_tasks.rs
    │   │       │       ├── mod.rs
    │   │       │       ├── save_task.rs
    │   │       │       ├── task_row.rs
    │   │       │       ├── tests/
    │   │       │       │   ├── deletes.rs
    │   │       │       │   ├── mod.rs
    │   │       │       │   ├── queries.rs
    │   │       │       │   ├── saves.rs
    │   │       │       │   ├── support.rs
    │   │       │       │   └── updates.rs
    │   │       │       ├── turso_task_repository.rs
    │   │       │       └── update_task.rs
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
Se você já iniciou o servidor, a pasta `api_01` também pode conter `tasks.db` e arquivos auxiliares do banco.
