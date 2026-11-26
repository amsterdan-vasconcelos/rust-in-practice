# 00 — Criar uma API independente com Cargo

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Criar uma crate binária separada da API 01
- Executar Cargo no diretório que contém Cargo.toml

## Construção e decisões

Crie um projeto novo em uma pasta de estudo que ainda não exista. Não execute cargo new sobre a api_02 concluída. A API 01 serve de pré-requisito conceitual, mas nenhum fonte dela é copiado nesta trilha. Neste primeiro checkpoint não há dependências nem testes de comportamento. O pacote final se chama todo-api; a pasta do exercício pode ter outro nome.

## Comandos

Execute dentro do projeto de estudo, exceto cargo new, que roda na pasta que receberá o projeto.

```bash
cargo new minha-api-02 --bin --name todo-api
cd minha-api-02
```

## Arquivos completos

Substitua o conteúdo inteiro de cada arquivo indicado. Arquivos não listados permanecem como na aula anterior. Os testes fazem parte dos blocos; não acrescente uma segunda cópia deles. Todos os caminhos são relativos à raiz do projeto de estudo.

### `Cargo.toml`

<!-- file: Cargo.toml -->
```toml
[package]
name = "todo-api"
version = "0.1.0"
edition = "2024"

[dependencies]
```

### `src/main.rs`

<!-- file: src/main.rs -->
```rust
fn main() {}
```

## Verificação antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **0 testes aprovados**.

Avisos de código ainda não usado podem aparecer antes de todas as bordas estarem conectadas; eles não representam testes com falha. Não esconda esses avisos com allow indiscriminado. O Clippy rigoroso é exigido sobre a versão completa.

## Exercício de compreensão

Explique por que executar cargo test na pasta pai sem Cargo.toml falha.
