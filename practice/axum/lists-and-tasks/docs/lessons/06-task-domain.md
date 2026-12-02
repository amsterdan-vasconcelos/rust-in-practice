# 05 — Domínio de tarefas e vínculo com listas

[Índice](../README.md) · [Conceitos de Rust](../rust-concepts.md)

## Objetivos

- Modelar TaskId, TaskName e TaskDescription
- Reutilizar ListId no vínculo da tarefa
- Preservar distinção entre None e descrição vazia

## Construção e decisões

Com a aplicação de listas pronta, modele o domínio de tarefas. Cada tarefa tem seu próprio ID e guarda o ListId da lista à qual pertence.

## 1. Declare a feature de tarefas

Com as listas funcionando, registre a segunda feature. O domínio da tarefa pode usar ListId para representar seu vínculo com uma lista.

Na raiz de lists-and-tasks, crie as pastas usadas neste capítulo.

```bash
mkdir -p src/features/task/domain
```

`mkdir -p` prepara `src/features/task/domain` e cria as pastas pais que estiverem faltando.

### `src/features/mod.rs`

<!-- file: src/features/mod.rs -->
```rust
pub mod list;
pub mod task;
```

A raiz de `features` passa a declarar `task` ao lado de `list`, deixando as duas features acessíveis no projeto.

### `src/features/task/mod.rs`

<!-- file: src/features/task/mod.rs -->
```rust
pub mod domain;
```

A feature de tarefas começa pelo módulo `domain`. A aplicação e a infraestrutura entram nas aulas seguintes.

### `src/features/task/domain/mod.rs`

```rust
pub mod task;
pub mod task_description;
pub mod task_id;
pub mod task_name;
```

Declare os módulos da entidade `Task` e dos tipos de ID, nome e descrição.

## 2. Modele o ID e o nome da tarefa

TaskId e TaskName protegem as regras da tarefa. TaskDescription valida o comprimento. Uma descrição vazia é um texto válido e continua diferente de uma descrição ausente.

### `src/features/task/domain/task_id.rs`

<!-- file: src/features/task/domain/task_id.rs -->
```rust
use std::{fmt, str::FromStr};

use uuid::Uuid;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct TaskId(Uuid);

impl TaskId {
    pub fn new() -> Self {
        Self(Uuid::new_v4())
    }
}

impl FromStr for TaskId {
    type Err = uuid::Error;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        Uuid::parse_str(value).map(Self)
    }
}

impl fmt::Display for TaskId {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        self.0.fmt(formatter)
    }
}
```

`TaskId::new` gera um UUID. `FromStr` permite ler um ID de texto com `parse()`, e `Display` permite escrevê-lo novamente com `to_string()`. Os testes conferem a conversão nos dois sentidos e a rejeição de um UUID inválido.

### `src/features/task/domain/task_name.rs`

<!-- file: src/features/task/domain/task_name.rs -->
```rust
use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TaskName(String);

#[derive(Debug, Error)]
pub enum TaskNameError {
    #[error("o nome da tarefa não pode ser vazio")]
    Empty,

    #[error("o nome não pode exceder {} caracteres", TaskName::MAX_LENGTH)]
    TooLong,
}

impl TaskName {
    pub const MAX_LENGTH: usize = 200;

    pub fn as_str(&self) -> &str {
        &self.0
    }

    pub fn into_inner(self) -> String {
        self.0
    }
}

impl TryFrom<String> for TaskName {
    type Error = TaskNameError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        let trimmed = value.trim();

        if trimmed.is_empty() {
            return Err(TaskNameError::Empty);
        }

        if trimmed.chars().count() > Self::MAX_LENGTH {
            return Err(TaskNameError::TooLong);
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

`TryFrom<String>` tira os espaços das pontas, preserva os espaços internos e valida o comprimento em caracteres. Os testes incluem nomes vazios e os limites com texto Unicode.

## 3. Modele a descrição da tarefa

Com o ID e o nome definidos, modele o texto opcional. Quando a descrição vier preenchida, seu tipo verifica o limite de caracteres.

### `src/features/task/domain/task_description.rs`

<!-- file: src/features/task/domain/task_description.rs -->
```rust
use thiserror::Error;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct TaskDescription(String);

#[derive(Debug, Error)]
pub enum TaskDescriptionError {
    #[error(
        "a descrição não pode exceder {} caracteres",
        TaskDescription::MAX_LENGTH
    )]
    TooLong,
}

impl TaskDescription {
    pub const MAX_LENGTH: usize = 5_000;

    pub fn as_str(&self) -> &str {
        &self.0
    }

    pub fn into_inner(self) -> String {
        self.0
    }
}

impl TryFrom<String> for TaskDescription {
    type Error = TaskDescriptionError;

    fn try_from(value: String) -> Result<Self, Self::Error> {
        if value.chars().count() > Self::MAX_LENGTH {
            return Err(TaskDescriptionError::TooLong);
        }
        Ok(Self(value))
    }
}
```

A validação mede o comprimento e preserva o texto recebido. Uma string vazia pode estar dentro de Some.

## 4. Monte a entidade Task

Com os tipos prontos, agrupe o ID da tarefa, o ID da lista, o nome e a descrição opcional na entidade.

### `src/features/task/domain/task.rs`

<!-- file: src/features/task/domain/task.rs -->
```rust
use crate::features::{
    list::domain::list_id::ListId,
    task::domain::{task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
};

#[derive(Debug, Clone)]
pub struct Task {
    pub id: TaskId,
    pub list_id: ListId,
    pub name: TaskName,
    pub description: Option<TaskDescription>,
}
```

A entidade guarda seu próprio `TaskId`, o `ListId` da lista à qual pertence, o nome e a descrição opcional.

## 5. Declare os testes do domínio

Com os tipos e a entidade prontos, declare a suíte que vai conferir as regras do domínio.

```bash
mkdir -p src/features/task/domain/tests
```

A pasta reúne um arquivo de teste para cada tipo.

### `src/features/task/domain/mod.rs`

<!-- file: src/features/task/domain/mod.rs -->
```rust
pub mod task;
pub mod task_description;
pub mod task_id;
pub mod task_name;

#[cfg(test)]
mod tests;
```

Acrescente `mod tests;` no fim. `#[cfg(test)]` carrega a suíte ao compilar os testes.

### `src/features/task/domain/tests/mod.rs`

<!-- file: src/features/task/domain/tests/mod.rs -->
```rust
mod task_description;
mod task_id;
mod task_name;
```

Declare os arquivos dos cenários antes de escrevê-los.

## 6. Teste ID e nome

Com os módulos declarados, teste primeiro o ID e o nome. Esses tipos validam os valores antes de montar a entidade.

### `src/features/task/domain/tests/task_id.rs`

<!-- file: src/features/task/domain/tests/task_id.rs -->
```rust
use crate::features::task::domain::task_id::*;

#[test]
fn parses_and_formats_a_uuid_without_changing_its_identity() {
    let value = "550e8400-e29b-41d4-a716-446655440000";
    let id: TaskId = value.parse().expect("o UUID de teste deveria ser válido");

    assert_eq!(id.to_string(), value);
    assert_eq!(
        id.to_string()
            .parse::<TaskId>()
            .expect("o ID formatado deveria poder ser interpretado novamente"),
        id
    );
}

#[test]
fn rejects_invalid_uuid() {
    assert!("invalid-id".parse::<TaskId>().is_err());
}
```

Os testes interpretam e formatam um UUID válido e conferem a rejeição de um ID inválido.

### `src/features/task/domain/tests/task_name.rs`

<!-- file: src/features/task/domain/tests/task_name.rs -->
```rust
use crate::features::task::domain::task_name::*;

#[test]
fn trims_name_and_preserves_internal_spaces() {
    let name = TaskName::try_from("  Compras  da semana  ".to_string())
        .expect("o nome de teste deveria ser válido");
    assert_eq!(name.as_str(), "Compras  da semana");
}

#[test]
fn rejects_empty_and_whitespace_only_names() {
    for value in ["", " ", "\t\n"] {
        assert!(matches!(
            TaskName::try_from(value.to_string()),
            Err(TaskNameError::Empty)
        ));
    }
}

#[test]
fn enforces_unicode_length_after_trimming() {
    let text = "á".repeat(TaskName::MAX_LENGTH);
    let name = TaskName::try_from(format!("  {text}  ")).expect("o limite deveria ser aceito");
    assert_eq!(name.as_str(), text);
    assert!(matches!(
        TaskName::try_from(format!("{text}á")),
        Err(TaskNameError::TooLong)
    ));
}
```

Os testes verificam a normalização do nome, a rejeição de nomes em branco e o limite contado em caracteres Unicode.

## 7. Teste a descrição

Depois de conferir ID e nome, verifique a preservação e os limites da descrição opcional.

### `src/features/task/domain/tests/task_description.rs`

<!-- file: src/features/task/domain/tests/task_description.rs -->
```rust
use crate::features::task::domain::task_description::*;

#[test]
fn preserves_description_formatting() {
    let text = "  Comprar frutas\nComparar preços  ";
    let description =
        TaskDescription::try_from(text.to_string()).expect("a descrição deveria ser válida");
    assert_eq!(description.as_str(), text);
}

#[test]
fn accepts_empty_and_whitespace_only_descriptions() {
    for text in ["", "   ", "\t\n"] {
        let description =
            TaskDescription::try_from(text.to_string()).expect("a descrição deveria ser válida");
        assert_eq!(description.as_str(), text);
    }
}

#[test]
fn enforces_unicode_length_without_trimming() {
    let text = "🦀".repeat(TaskDescription::MAX_LENGTH);
    let description = TaskDescription::try_from(text.clone()).expect("o limite deveria ser aceito");
    assert_eq!(description.as_str(), text);
    assert!(matches!(
        TaskDescription::try_from(format!("{text} ")),
        Err(TaskDescriptionError::TooLong)
    ));
}
```

Os cenários conferem formatação, espaços, texto vazio e o limite de caracteres. Uma descrição vazia ainda é texto presente.

## 8. Confira esta versão

Com os arquivos desta aula no lugar, execute os comandos abaixo.

Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.

```bash
cargo fmt --check
```

`--check` pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.

```bash
cargo test
```

O resultado esperado é 33 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.

## 9. Confira os arquivos da aula

Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.

```text
lists-and-tasks/
└── src/
    └── features/
        ├── mod.rs
        └── task/
            ├── domain/
            │   ├── mod.rs
            │   ├── task.rs
            │   ├── task_description.rs
            │   ├── task_id.rs
            │   ├── task_name.rs
            │   └── tests/
            │       ├── mod.rs
            │       ├── task_description.rs
            │       ├── task_id.rs
            │       └── task_name.rs
            └── mod.rs
```

## 10. Confira sua compreensão

Com as regras testadas, revise os tipos da tarefa e como ela se vincula a uma lista.

Escolha uma alternativa por pergunta. Depois, abra a resposta para conferir seu raciocínio.

### 1. Por que Task guarda TaskId e ListId?

- **A.** Um identifica a tarefa e o outro identifica a lista à qual ela pertence
- **B.** Os dois identificam a mesma tarefa em formatos diferentes
- **C.** ListId substitui TaskId quando a tarefa tem uma descrição

<details>
<summary>Ver resposta</summary>

**A.** Cada tarefa tem sua própria identidade e mantém uma referência tipada à lista.

</details>

### 2. Como o domínio representa uma descrição vazia e uma descrição ausente?

- **A.** As duas viram None
- **B.** O texto vazio pode estar em Some e a ausência é None
- **C.** As duas geram TaskDescriptionError

<details>
<summary>Ver resposta</summary>

**B.** A descrição pode ser um texto vazio. Option distingue um texto presente de um campo ausente.

</details>

### 3. Qual alteração TaskName::try_from faz antes de validar o limite?

- **A.** Remove todos os espaços do nome
- **B.** Converte o nome em letras minúsculas
- **C.** Remove só os espaços das pontas

<details>
<summary>Ver resposta</summary>

**C.** A conversão usa trim e preserva os espaços entre as palavras.

</details>
