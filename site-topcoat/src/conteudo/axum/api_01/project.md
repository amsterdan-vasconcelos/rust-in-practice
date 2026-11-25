---
title: "Criar o primeiro projeto Rust"
description: "Abra o terminal no local onde você quer guardar seus projetos. Crie a pasta `learn-apis-axum` e entre nela. Essa será a pasta principal do curso e vai reunir as quatro APIs."
number: 1
total: 11
canonical: "/api-01/project"
objectives:
  - "Criar a pasta do curso e a pasta da API 01"
  - "Iniciar um projeto Rust com o Cargo"
  - "Entender os arquivos criados e rodar o programa"
---

## 1. Crie a pasta do curso {#1-crie-a-pasta-do-curso}
Abra o terminal no local onde você quer guardar seus projetos. Crie a pasta `learn-apis-axum` e entre nela. Essa será a pasta principal do curso e vai reunir as quatro APIs.
```bash title="Terminal"
mkdir learn-apis-axum cd learn-apis-axum
```

## 2. Crie a pasta da API 01 {#2-crie-a-pasta-da-api-01}
Dentro de `learn-apis-axum`, crie a pasta `api_01` e entre nela. Nas próximas aulas, vamos trabalhar dentro de `api_01`.
```bash title="Terminal"
mkdir api_01
cd api_01
```

## 3. Inicie o projeto Rust {#3-inicie-o-projeto-rust}
O Cargo é a ferramenta que vem com o Rust para criar e executar projetos. Rode este comando dentro de `api_01`.
```bash title="Terminal"
cargo init --bin --name tasks-api-01 --vcs none
```
Cada parte do comando tem uma função.
- `cargo init` prepara a pasta atual como um projeto Rust.
- `--bin` escolhe o modelo de programa executável, com um arquivo `src/main.rs`.
- `--name tasks-api-01` define o nome do projeto no Cargo. A pasta continua se chamando `api_01`.
- `--vcs none` faz o Cargo pular a criação de um repositório Git. Assim, as quatro APIs podem compartilhar um único repositório na raiz do curso.
::: glossary
- {glossary cargo}
:::

## 4. Veja os arquivos criados {#4-veja-os-arquivos-criados}
Abra `api_01` no seu editor. Estes são os dois arquivos que o Cargo já criou.
### `src/main.rs` {#src-main-rs}
A função `main` é onde o programa começa. A linha com `println!` escreve `Hello, world!` no terminal.
```rust title="src/main.rs"
fn main() {
    println!("Hello, world!");
}
```
::: glossary
- {glossary macro_bang}
:::
### `Cargo.toml` {#cargo-toml}
Esse arquivo guarda as configurações do projeto. Em `[package]`, você encontra o nome, a versão do projeto e a edição do Rust escolhida para ele. A seção `[dependencies]` é onde serão listadas as bibliotecas que vamos usar. Por enquanto, ela está vazia.
```toml title="Cargo.toml"
[package]
name = "tasks-api-01"
version = "0.1.0"
edition = "2024"

[dependencies]
```
::: glossary
- {glossary cargo}
:::

## 5. Rode o programa {#5-rode-o-programa}
Ainda no terminal, dentro de `api_01`, peça ao Cargo para compilar e executar o programa.
```bash title="Terminal"
cargo run
```
A última linha no terminal deve ser `Hello, world!`.

## 6. Confira sua árvore de arquivos {#6-confira-sua-arvore-de-arquivos}
Sua árvore de arquivos deve ficar assim.
```text title="Exemplo"
learn-apis-axum/
└── api_01/
    ├── Cargo.lock
    ├── Cargo.toml
    ├── src/
    │   └── main.rs
    └── target/
```
O Cargo gera `Cargo.lock` e `target/` ao executar o projeto. A pasta `target/` guarda os arquivos da compilação.
