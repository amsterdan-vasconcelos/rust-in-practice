# 03 — Domínio de listas com ListId e ListName

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Usar newtypes com campos internos privados
- Validar nomes antes de construir entidades
- Ler FromStr, Display e erros tipados

## Construção e decisões

Começamos pelas listas. O padrão newtype usa uma struct de tupla com um único campo para envolver um tipo existente. `ListId(Uuid)` cria um tipo próprio para o identificador. Uma função que recebe `ListId` exige esse tipo, mesmo que o valor interno seja um `Uuid`. Um alias como `type ListName = String;` dá um segundo nome ao mesmo tipo. [Padrão newtype no Rust Book](https://doc.rust-lang.org/book/ch20-04-advanced-types.html#type-safety-and-abstraction-with-the-newtype-pattern)

Em `pub struct ListName(String)`, o tipo é público e o campo continua privado. Fora do módulo, use `ListName::try_from(...)` para validar e construir o valor. A conversão aplica `trim` e conta os caracteres com `chars()`. A entidade `List` recebe um ID e um nome já validados.

## Dependências

Declare as bibliotecas em `[dependencies]` no `Cargo.toml`. O manifesto abaixo pede versões compatíveis com a série 2 de `thiserror` e com a série 1 de `uuid`. A feature `v4` habilita a geração dos IDs das listas.

Ao executar `cargo test` no fim da aula, o Cargo resolve as versões, baixa as dependências que ainda não estiverem no cache e compila o projeto. O `Cargo.lock` registra as versões exatas escolhidas para reutilização nas próximas execuções.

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
thiserror = "2"
uuid = { version = "1", features = ["v4"] }
```

Na raiz de `lists-and-tasks`, crie a pasta do domínio. Depois declare os módulos abaixo, do pai para o filho.

```bash
mkdir -p src/features/list/domain
```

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

<!-- file: src/features/list/domain/mod.rs -->
```rust
pub mod list;
pub mod list_id;
pub mod list_name;
```

Declare os três arquivos que formam o domínio de listas. `list` contém a entidade e os outros dois módulos contêm os tipos dos seus campos.

Com os módulos declarados, implemente os tipos do domínio antes da entidade que os usa.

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

#[cfg(test)]
mod tests {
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
}
```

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

#[cfg(test)]
mod tests {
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
}
```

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

## Verificação antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **5 testes aprovados**.

Avisos de código ainda não usado podem aparecer antes de todas as bordas estarem conectadas; eles não representam testes com falha. Não esconda esses avisos com allow indiscriminado. O Clippy rigoroso é exigido sobre a versão completa.

## Confira sua compreensão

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
