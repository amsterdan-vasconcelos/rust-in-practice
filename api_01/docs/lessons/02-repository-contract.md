# 02 — O contrato de persistência

[Índice da trilha](../README.md)

Pré-requisito: [Entidade Task, strings e validações](01-domain.md).

## Objetivo

- Declarar uma trait com save
- Distinguir contrato de implementação
- Ler empréstimos e uma assinatura async

## Construção

A aplicação declara o comportamento de que precisa, antes de escolher como persistir. O contrato inicial só possui `save`; não antecipamos métodos das próximas operações.

```bash
mkdir -p src/features/task/app/interfaces
```

`save(&self, task: &Task)` recebe empréstimos do repositório e da tarefa. `Result<(), String>` representa sucesso sem outro dado ou uma mensagem de erro. O `async fn` permite uma implementação que aguarde entrada/saída. Declarar esse contrato não exige Tokio.

A interface sozinha não acrescenta comportamento executável. Por isso o número de testes permanece nove. A trait depende da entidade do domínio; o domínio não depende da trait nem da infraestrutura.

## Arquivos deste checkpoint

Todos os caminhos são relativos à raiz da API 01. Substitua cada arquivo pelo bloco completo; arquivos não listados permanecem como na aula anterior.

### [src/features/task/app/interfaces/mod.rs](../../src/features/task/app/interfaces/mod.rs)

<!-- file: src/features/task/app/interfaces/mod.rs -->
```rust
pub mod task_repository;
```

### [src/features/task/app/interfaces/task_repository.rs](../../src/features/task/app/interfaces/task_repository.rs)

<!-- file: src/features/task/app/interfaces/task_repository.rs -->
```rust
use crate::features::task::domain::task::Task;

pub trait TaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String>;
}
```

### [src/features/task/app/mod.rs](../../src/features/task/app/mod.rs)

<!-- file: src/features/task/app/mod.rs -->
```rust
pub mod interfaces;
```

### [src/features/task/mod.rs](../../src/features/task/mod.rs)

<!-- file: src/features/task/mod.rs -->
```rust
pub mod app;
pub mod domain;
```

## Verificar antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **9 testes passando**. Uma execução com zero testes não comprova esta etapa. Confira as declarações de módulos e os blocos `#[cfg(test)]`.

Próxima aula: [Criar tarefas antes de escolher o banco](03-create-usecase.md).
