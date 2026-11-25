---
title: "O contrato de persistência"
description: "A tarefa já sabe quais dados são válidos. Agora a aplicação precisa de uma forma de pedir que a tarefa seja salva. Vamos escrever esse contrato usando só Rust."
number: 3
total: 11
canonical: "/api-01/repository-contract"
objectives:
  - "Declarar como a aplicação pede para salvar uma tarefa"
  - "Entender as referências da assinatura e o retorno da operação"
  - "Conectar a pasta da aplicação aos módulos da feature"
---

A tarefa já sabe quais dados são válidos. Agora a aplicação precisa de uma forma de pedir que a tarefa seja salva. Vamos escrever esse contrato usando só Rust.

Todos os caminhos e comandos abaixo partem de `api_01`. Crie ou substitua o arquivo pelo bloco completo indicado.

## 1. Declare os módulos da aplicação {#1-declare-os-modulos-da-aplicacao}
```bash title="Terminal"
mkdir -p src/features/task/app/interfaces
```
Essa pasta guarda as interfaces da aplicação. Declare os módulos até chegar ao arquivo que vai conter o contrato.
### `src/features/task/mod.rs` {#src-features-task-mod-rs}
```rust title="src/features/task/mod.rs"
pub mod app;
pub mod domain;
```
A feature agora tem aplicação e domínio. A interface usa `Task`, que continua definida em `domain`.
### `src/features/task/app/mod.rs` {#src-features-task-app-mod-rs}
```rust title="src/features/task/app/mod.rs"
pub mod interfaces;
```
O módulo `app` reúne as partes da aplicação. Ele começa com a pasta `interfaces`.
### `src/features/task/app/interfaces/mod.rs` {#src-features-task-app-interfaces-mod-rs}
```rust title="src/features/task/app/interfaces/mod.rs"
pub mod task_repository;
```
O `mod` declara o arquivo `task_repository.rs`. O `pub` permite que os outros módulos usem a trait por esse caminho.

## 2. Declare o contrato {#2-declare-o-contrato}
### `src/features/task/app/interfaces/task_repository.rs` {#src-features-task-app-interfaces-task-repository-rs}
```rust title="src/features/task/app/interfaces/task_repository.rs"
use crate::features::task::domain::task::Task;

pub trait TaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String>;
}
```
Uma trait descreve operações que um tipo deve oferecer. Qualquer repositório que implementar `TaskRepository` precisa fornecer `save`.
- `&self` empresta o repositório para a chamada.
- `&Task` empresta a tarefa. Quem chamou continua com ela depois da gravação.
- `Ok(())` confirma a gravação. `Err(String)` traz a mensagem de falha.
- `async fn` permite que uma implementação espere uma operação, por exemplo, uma gravação no banco. Nesta aula, estamos só declarando a assinatura.
::: glossary
- {glossary trait}
- {glossary as_ref}
- {glossary result}
- {glossary async}
:::

## 3. Confira o projeto {#3-confira-o-projeto}
```bash title="Terminal"
cargo test
```
A trait só acrescentou uma assinatura. Os **9 testes do domínio** continuam sendo toda a suíte deste ponto.

## 4. Confira sua árvore de arquivos {#4-confira-sua-arvore-de-arquivos}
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
    │   │       │   └── mod.rs
    │   │       ├── domain/
    │   │       │   ├── mod.rs
    │   │       │   └── task.rs
    │   │       └── mod.rs
    │   └── main.rs
    └── target/
```
