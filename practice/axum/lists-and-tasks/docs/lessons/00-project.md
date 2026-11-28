# 02 — Criar uma API independente com Cargo

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Criar uma crate binária com Cargo
- Executar Cargo no diretório que contém Cargo.toml

## Construção e decisões

Com [Rust e xh instalados](setup.md), escolha onde guardar o projeto e crie uma pasta de estudo chamada `lists-and-tasks`. Use uma pasta nova para acompanhar os arquivos de cada etapa. O Cargo usa o nome dessa pasta para o pacote.

## Comandos

No local escolhido para guardar o projeto, crie a pasta, entre nela e inicialize a crate.

```bash
mkdir lists-and-tasks
cd lists-and-tasks
cargo init --bin --vcs none
```

## Arquivos completos

Substitua o conteúdo inteiro de cada arquivo indicado. Arquivos não listados permanecem como na aula anterior. Os testes fazem parte dos blocos; não acrescente uma segunda cópia deles. Todos os caminhos são relativos à raiz do projeto de estudo.

### `Cargo.toml`

<!-- file: Cargo.toml -->
```toml
[package]
name = "lists-and-tasks"
version = "0.1.0"
edition = "2024"

[dependencies]
```

### `src/main.rs`

<!-- file: src/main.rs -->
```rust
fn main() {
    println!("Hello, world!");
}
```

## Verificação antes de avançar

```bash
cargo run
cargo fmt --check
cargo test
```

O programa imprime `Hello, world!`. A suíte ainda tem **0 testes**.

Avisos de código ainda não usado podem aparecer antes de todas as bordas estarem conectadas; eles não representam testes com falha. Não esconda esses avisos com allow indiscriminado. O Clippy rigoroso é exigido sobre a versão completa.

## Exercício de compreensão

Explique por que executar cargo test na pasta pai sem Cargo.toml falha.
