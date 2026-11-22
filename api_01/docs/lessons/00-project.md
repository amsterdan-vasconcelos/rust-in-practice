# 00 — Criar o projeto e entender o Cargo

[Índice da trilha](../README.md)

## Objetivo

- Criar uma crate binária
- Localizar Cargo.toml
- Executar e testar sem dependências

## Construção

Começamos apenas com Rust. O objetivo não é instalar o servidor HTTP: é reconhecer o executável, o manifesto e o ciclo de execução.

A partir da raiz `learn-apis-axum`, crie a pasta e inicialize o projeto:

```bash
mkdir api_01
cd api_01
cargo init --bin --name tasks-api-01 --vcs none
cargo run
cargo test
```

O programa imprime `Hello, world!`. Zero testes é o resultado correto somente neste primeiro checkpoint. O Cargo procura `Cargo.toml` na pasta atual e nas pastas ancestrais, não nas subpastas. Daqui em diante, execute os comandos desta trilha dentro de `api_01`.

O nome do pacote é `tasks-api-01`; a crate executável tem sua raiz em `src/main.rs`. Não criamos `lib.rs`, workspace Cargo, servidor, banco ou dependências antecipadas.

## Arquivos deste checkpoint

Todos os caminhos são relativos à raiz da API 01. Substitua cada arquivo pelo bloco completo; arquivos não listados permanecem como na aula anterior.

### [Cargo.toml](../../Cargo.toml)

<!-- file: Cargo.toml -->
```toml
[package]
name = "tasks-api-01"
version = "0.1.0"
edition = "2024"

[dependencies]
```

### [src/main.rs](../../src/main.rs)

<!-- file: src/main.rs -->
```rust
fn main() {
    println!("Hello, world!");
}
```

## Verificar antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **0 testes passando**. Não há testes de regra de negócio ainda.

Próxima aula: [Entidade Task, strings e validações](01-domain.md).
