# 03 — Domínio de listas com ListId e ListName

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Usar newtypes com campos internos privados
- Validar nomes antes de construir entidades
- Ler FromStr, Display e erros tipados

## Construção e decisões

ListId e ListName carregam as regras de ID e nome. A entidade List reúne os dois tipos. Depois de implementar o domínio, execute a suíte que verifica esses valores.

## 1. Declare as dependências do domínio

O domínio de listas precisa gerar IDs e representar erros de validação. Em Rust, é comum declarar as bibliotecas que o projeto usa na seção `[dependencies]` do `Cargo.toml`. Salve o arquivo completo abaixo.

### `Cargo.toml`

<!-- file: Cargo.toml -->
```toml
[package]
name = "lists-and-tasks"
version = "0.1.0"
edition = "2024"

[dependencies]
thiserror = "2"
uuid = { version = "1", features = ["v4"] }
```

- `thiserror = "2"` pede uma versão compatível com a série 2. Vamos usar `#[derive(thiserror::Error)]` e `#[error(...)]` nos erros de domínio para implementar `Error` e definir suas mensagens de `Display`.
- `uuid` usa a série 1. A opção `features = ["v4"]` habilita a geração dos UUIDs v4 que vamos usar como IDs das listas.

Quando você rodar `cargo test` no fim da aula, o Cargo resolve as versões compatíveis, baixa o que ainda não estiver no cache e compila o projeto com as dependências. Comandos como `cargo build` e `cargo run` também preparam as dependências quando necessário. O `Cargo.lock` registra as versões exatas resolvidas para que o Cargo possa reutilizá-las nas próximas execuções.

## 2. Declare os módulos da feature

Comece na raiz da crate e vá até o domínio da lista. Cada mod registra um arquivo ou uma pasta na árvore lógica de Rust.

Na raiz de lists-and-tasks, crie as pastas usadas neste capítulo.

```bash
mkdir -p src/features/list/domain
```

`mkdir -p` prepara `src/features/list/domain` e cria as pastas pais que estiverem faltando.

### `src/main.rs`

<!-- file: src/main.rs -->
```rust
mod features;

fn main() {}
```

A declaração `mod features;` liga a raiz do programa à pasta `features`. A função `main` fica vazia enquanto construímos o domínio.

### `src/features/mod.rs`

<!-- file: src/features/mod.rs -->
```rust
pub mod list;
```

Declare `list` como módulo público para dar acesso à feature a partir do restante do projeto.

### `src/features/list/mod.rs`

<!-- file: src/features/list/mod.rs -->
```rust
pub mod domain;
```

Exponha o módulo `domain` da feature para que os casos de uso possam importar seus tipos nas próximas aulas.

### `src/features/list/domain/mod.rs`

```rust
pub mod list;
pub mod list_id;
pub mod list_name;
```

Declare os três arquivos que formam o domínio de listas. `list` contém a entidade e os outros dois módulos contêm os tipos dos seus campos.

## 3. Crie os tipos do ID e do nome

Vamos criar tipos próprios para o ID e o nome de uma lista. **Newtype** é um padrão de modelagem em Rust. Usamos uma *struct de tupla* com um único campo para envolver um tipo existente. Em `struct ListId(Uuid)`, os parênteses declaram o campo, que pode ser lido como `self.0` dentro de uma implementação do tipo. [Padrão newtype no Rust Book](https://doc.rust-lang.org/book/ch20-04-advanced-types.html#type-safety-and-abstraction-with-the-newtype-pattern).

Uma função que recebe `ListId` exige esse tipo. Passar um `Uuid` diretamente gera um erro de compilação. Já um alias como `type ListName = String;` dá outro nome ao mesmo tipo e ainda permite passar qualquer `String`.

Em `pub struct ListName(String)`, `pub` torna o tipo acessível, e o campo entre parênteses continua privado. Fora do módulo, você cria o valor com `ListName::try_from(...)`. A conversão remove os espaços nas pontas e aceita de 1 a 100 caracteres. Para `ListId`, você pode gerar um UUID novo ou interpretar um ID recebido em texto.

### `src/features/list/domain/list_id.rs`

<!-- file: src/features/list/domain/list_id.rs -->
```rust
use std::{fmt, str::FromStr};

use uuid::Uuid;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ListId(Uuid);

impl ListId {
    pub fn new() -> Self {
        Self(Uuid::new_v4())
    }
}

impl FromStr for ListId {
    type Err = uuid::Error;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        Uuid::parse_str(value).map(Self)
    }
}

impl fmt::Display for ListId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        self.0.fmt(formatter)
    }
}
```

FromStr permite escrever value.parse::<ListId>(). Display permite apresentar o mesmo ID em texto. O Uuid continua dentro do newtype.

O atributo `derive` gera as implementações que o ID precisa. `Debug` permite inspecioná-lo com `format!("{id:?}")`. `Clone` permite chamar `id.clone()`, e `Copy` permite escrever `let outro = id;` e continuar usando `id`. `PartialEq` disponibiliza `id == outro`. `Eq` indica que a igualdade é total para o tipo.

### `src/features/list/domain/list_name.rs`

<!-- file: src/features/list/domain/list_name.rs -->
```rust
use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ListName(String);

#[derive(Debug, Error)]
pub enum ListNameError {
    #[error("o nome da lista não pode ser vazio")]
    Empty,

    #[error("o nome não pode exceder {} caracteres", ListName::MAX_LENGTH)]
    TooLong,
}

impl ListName {
    pub const MAX_LENGTH: usize = 100;

    pub fn as_str(&self) -> &str {
        &self.0
    }

    pub fn into_inner(self) -> String {
        self.0
    }
}

impl TryFrom<String> for ListName {
    type Error = ListNameError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        let trimmed = value.trim();

        if trimmed.is_empty() {
            return Err(ListNameError::Empty);
        }

        if trimmed.chars().count() > Self::MAX_LENGTH {
            return Err(ListNameError::TooLong);
        }

        let name = if trimmed.len() == value.len() {
            value
        } else {
            trimmed.to_owned()
        };

        Ok(Self(name))
    }
}
```

TryFrom<String> só constrói ListName se a validação passar. chars().count() conta valores Unicode após trim, em vez de contar os bytes da string.

## 4. Monte a entidade List

Com os dois tipos disponíveis, monte a lista com seu ID e um nome validado. A entidade recebe os valores já tipados.

### `src/features/list/domain/list.rs`

<!-- file: src/features/list/domain/list.rs -->
```rust
use crate::features::list::domain::{list_id::ListId, list_name::ListName};

#[derive(Debug, Clone)]
pub struct List {
    pub id: ListId,
    pub name: ListName,
}
```

A entidade junta um `ListId` e um `ListName`. Quando uma `List` é construída, cada campo já tem o tipo que representa seu valor no domínio.

## 5. Declare os testes do domínio

Com os tipos e a entidade prontos, declare a suíte que vai conferir as regras do domínio.

```bash
mkdir -p src/features/list/domain/tests
```

A pasta reúne um arquivo de teste para cada tipo.

### `src/features/list/domain/mod.rs`

<!-- file: src/features/list/domain/mod.rs -->
```rust
pub mod list;
pub mod list_id;
pub mod list_name;

#[cfg(test)]
mod tests;
```

Acrescente `mod tests;` no fim. `#[cfg(test)]` carrega a suíte ao compilar os testes.

### `src/features/list/domain/tests/mod.rs`

<!-- file: src/features/list/domain/tests/mod.rs -->
```rust
mod list_id;
mod list_name;
```

Declare os arquivos dos cenários antes de escrevê-los.

## 6. Teste ID e nome

Com os módulos declarados, teste primeiro o ID e o nome. Esses tipos validam os valores antes de montar a entidade.

### `src/features/list/domain/tests/list_id.rs`

<!-- file: src/features/list/domain/tests/list_id.rs -->
```rust
use crate::features::list::domain::list_id::*;

#[test]
fn parses_and_formats_a_uuid_without_changing_its_identity() {
    let value = "550e8400-e29b-41d4-a716-446655440000";
    let id: ListId = value.parse().expect("o UUID de teste deveria ser válido");

    assert_eq!(id.to_string(), value);

    assert_eq!(
        id.to_string()
            .parse::<ListId>()
            .expect("o ID formatado deveria poder ser interpretado novamente"),
        id
    );
}

#[test]
fn rejects_invalid_uuid() {
    assert!("invalid-id".parse::<ListId>().is_err());
}
```

Os testes conferem que um UUID válido mantém sua identidade no caminho de ida e volta e que um texto inválido produz erro.

### `src/features/list/domain/tests/list_name.rs`

<!-- file: src/features/list/domain/tests/list_name.rs -->
```rust
use crate::features::list::domain::list_name::*;

#[test]
fn trims_name_and_preserves_internal_spaces() {
    let name = ListName::try_from("  Compras  da semana  ".to_string())
        .expect("o nome de teste deveria ser válido");

    assert_eq!(name.as_str(), "Compras  da semana");
}

#[test]
fn rejects_empty_and_whitespace_only_names() {
    for value in ["", " ", "\t\n"] {
        assert!(matches!(
            ListName::try_from(value.to_string()),
            Err(ListNameError::Empty)
        ));
    }
}

#[test]
fn enforces_unicode_length_after_trimming() {
    let text = "á".repeat(ListName::MAX_LENGTH);

    let name = ListName::try_from(format!("  {text}  ")).expect("o limite deveria ser aceito");

    assert_eq!(name.as_str(), text);

    assert!(matches!(
        ListName::try_from(format!("{text}á")),
        Err(ListNameError::TooLong)
    ));
}
```

Os cenários conferem o corte de espaços nas pontas, a rejeição de nomes vazios e a contagem de caracteres Unicode.

## 7. Confira esta versão

Com os arquivos desta aula no lugar, execute os comandos abaixo.

Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.

```bash
cargo fmt --check
```

`--check` pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.

```bash
cargo test
```

O resultado esperado é 5 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.

## 8. Confira os arquivos da aula

Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.

```text
lists-and-tasks/
├── Cargo.lock
├── Cargo.toml
└── src/
    ├── features/
    │   ├── list/
    │   │   ├── domain/
    │   │   │   ├── list.rs
    │   │   │   ├── list_id.rs
    │   │   │   ├── list_name.rs
    │   │   │   ├── mod.rs
    │   │   │   └── tests/
    │   │   │       ├── list_id.rs
    │   │   │       ├── list_name.rs
    │   │   │       └── mod.rs
    │   │   └── mod.rs
    │   └── mod.rs
    └── main.rs
```

## 9. Confira sua compreensão

Com o domínio testado, revise o papel dos newtypes e a validação do nome.

Escolha uma alternativa por pergunta. Depois, abra a resposta para conferir seu raciocínio.

### 1. O que ListName::try_from faz com o texto "  Estudos  "?

- **A.** Cria o nome "Estudos" depois de retirar os espaços das pontas
- **B.** Preserva os espaços, como fazemos com a descrição da tarefa
- **C.** Rejeita o nome por conter espaços nas pontas

<details>
<summary>Ver resposta</summary>

**A.** A conversão usa trim e valida o comprimento do nome resultante.

</details>

### 2. Qual implementação permite escrever texto.parse::&lt;ListId&gt;()?

- **A.** Display
- **B.** FromStr
- **C.** From&lt;String&gt;

<details>
<summary>Ver resposta</summary>

**B.** parse usa FromStr. A implementação de ListId valida o texto como UUID e devolve um Result.

</details>

### 3. Por que usar ListName como newtype em vez de um alias de String?

- **A.** Para escolher a tabela do banco de acordo com o nome
- **B.** Para permitir a criação do nome diretamente pelo campo interno
- **C.** Para ter um tipo distinto cujo campo privado protege a validação

<details>
<summary>Ver resposta</summary>

**C.** Um alias mantém o tipo String. O newtype cria um tipo distinto, e o campo privado faz o código de fora usar as formas de criação oferecidas pelo módulo.

</details>
