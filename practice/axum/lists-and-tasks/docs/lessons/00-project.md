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

O manifesto dá nome e versão ao pacote e seleciona a edição 2024. A seção `[dependencies]` está pronta para receber as crates da próxima aula.

### `src/main.rs`

<!-- file: src/main.rs -->
```rust
fn main() {
    println!("Hello, world!");
}
```

O Cargo gera uma função `main` como ponto de entrada. `println!` escreve a primeira mensagem no terminal quando o programa roda.

## Verificação antes de avançar

```bash
cargo run
cargo fmt --check
cargo test
```

O programa imprime `Hello, world!`. A suíte ainda tem **0 testes**.

Avisos de código ainda não usado podem aparecer antes de todas as bordas estarem conectadas; eles não representam testes com falha. Não esconda esses avisos com allow indiscriminado. O Clippy rigoroso é exigido sobre a versão completa.

## Confira sua compreensão

Escolha uma alternativa por pergunta. Depois, abra a resposta para conferir seu raciocínio.

### 1. Você já entrou na pasta lists-and-tasks. Qual comando inicializa a crate nessa pasta sem criar um repositório Git?

- **A.** cargo new lists-and-tasks --bin
- **B.** cargo init --bin --vcs none
- **C.** cargo run --bin lists-and-tasks

<details>
<summary>Ver resposta</summary>

**B.** cargo init trabalha na pasta atual, --bin cria um executável e --vcs none dispensa a inicialização do Git.

</details>

### 2. Qual arquivo declara o nome, a versão e a edição do pacote?

- **A.** src/main.rs
- **B.** Cargo.lock
- **C.** Cargo.toml

<details>
<summary>Ver resposta</summary>

**C.** Cargo.toml é o manifesto. Cargo.lock registra as versões resolvidas, e src/main.rs contém o ponto de entrada.

</details>

### 3. O que você deve ver no terminal ao rodar cargo run no projeto recém-criado?

- **A.** Hello, world!
- **B.** API disponível em http://127.0.0.1:3000
- **C.** Um JSON com a coleção vazia

<details>
<summary>Ver resposta</summary>

**A.** O programa inicial roda a função main gerada pelo Cargo. Nesta etapa ela só usa println! para imprimir a mensagem.

</details>
