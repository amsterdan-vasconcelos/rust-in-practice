---
title: "Entidade Task, strings e validações"
description: "Dentro de `api_01`, rode o comando abaixo."
number: 2
total: 11
canonical: "/api-01/domain"
objectives:
  - "Representar uma tarefa com identificador, nome e descrição opcional"
  - "Validar o nome e a descrição antes de criar a tarefa"
  - "Rodar e entender os primeiros testes do projeto"
---

## 1. Crie a pasta e declare os módulos {#1-crie-a-pasta-e-declare-os-modulos}
Dentro de `api_01`, rode o comando abaixo.
```bash title="Terminal"
mkdir -p src/features/task/domain
```
A opção `-p` cria também as pastas intermediárias que estiverem faltando. A seguir, salve as declarações dos módulos de cima para baixo, começando pelo `main.rs`. Com esse caminho ligado, o Rust Analyzer consegue analisar o `task.rs` enquanto você escreve, oferecendo sugestões e informações de tipo no editor.
### `src/main.rs` {#src-main-rs}
```rust title="src/main.rs"
mod features;

fn main() {
    println!("Hello, world!");
}
```
A linha nova é `mod features;`. Ela diz ao Rust que o próximo arquivo da árvore é `src/features/mod.rs`.
### `src/features/mod.rs` {#src-features-mod-rs}
```rust title="src/features/mod.rs"
pub mod task;
```
`pub mod task;` aponta para a funcionalidade inteira, que começa em `task/mod.rs`. O caminho muda porque este arquivo está em `features`.
### `src/features/task/mod.rs` {#src-features-task-mod-rs}
```rust title="src/features/task/mod.rs"
pub mod domain;
```
Este `mod.rs` declara o módulo `domain`. O Rust encontra seu conteúdo em `domain/mod.rs`.
### `src/features/task/domain/mod.rs` {#src-features-task-domain-mod-rs}
```rust title="src/features/task/domain/mod.rs"
pub mod task;
```
Aqui, `mod task;` declara o módulo que vamos escrever em `task.rs`, ao lado desse arquivo. O `pub` deixa outros módulos acessarem `task` pelo caminho do domínio.

## 2. Escreva a estrutura da tarefa {#2-escreva-a-estrutura-da-tarefa}
Crie o arquivo abaixo. A cada etapa, o novo bloco de `task.rs` já inclui o código anterior. Substitua o conteúdo inteiro do arquivo pela nova versão.
```rust title="src/features/task/domain/task.rs"
#[derive(Debug, Clone)]
pub struct Task {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
}
```
`Task` é uma `struct`, um tipo que agrupa os dados de uma tarefa.
- `id` é o identificador em texto, como `"task-1"`.
- `name` é o nome, como `"Estudar Rust"`.
- `description` usa `Option<String>`, que representa um texto opcional. `Some(texto)` guarda uma descrição, inclusive uma string vazia. `None` indica que a descrição está ausente.
Esses dados e as regras que vamos escrever ficam no domínio da API.
::: glossary
- {glossary option}
:::
### O que derive faz {#o-que-derive-faz}
Uma trait descreve uma capacidade que um tipo pode oferecer. `#[derive(Debug, Clone)]` pede ao compilador para gerar automaticamente a implementação dessas duas traits para `Task`.
- **`Debug`** permite inspecionar os campos da tarefa. Se `task` for uma tarefa, `println!("{task:?}");` pode imprimir `Task { id: "task-1", name: "Estudar Rust", description: None }`.
- **`Clone`** permite obter uma cópia explícita. `let copia = task.clone();` cria outra `Task` com os mesmos dados. A variável `task` continua disponível depois da cópia.
::: glossary
- {glossary clone}
- {glossary debug}
- {glossary trait}
:::
### Por que a struct e os campos têm pub {#por-que-a-struct-e-os-campos-tem-pub}
Em `pub struct Task`, o `pub` permite que outros módulos usem o tipo `Task` pelo caminho do módulo. Cada campo tem sua própria visibilidade. O `pub` de `name`, por exemplo, permite ler `task.name` diretamente. Isso ajuda quando outra parte da API precisa salvar a tarefa ou mostrar seus dados. Os campos públicos também podem ser alterados se a tarefa estiver em uma variável mutável. Vamos usar o construtor para aplicar as regras ao criar uma tarefa.

## 3. Acrescente a validação do nome {#3-acrescente-a-validacao-do-nome}
```rust title="src/features/task/domain/task.rs"
const MAX_NAME_LENGTH: usize = 200;

#[derive(Debug, Clone)]
pub struct Task {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
}

pub fn validate_name(value: String) -> Result<String, String> {
    let value = value.trim();

    if value.is_empty() {
        return Err("o nome da tarefa não pode ser vazio".to_string());
    }

    if value.chars().count() > MAX_NAME_LENGTH {
        return Err(format!(
            "o nome não pode exceder {MAX_NAME_LENGTH} caracteres"
        ));
    }

    Ok(value.to_owned())
}
```
O `pub` em `pub fn validate_name` permite que outros módulos chamem a função. Quando chegarmos ao HTTP, vamos reaproveitá-la para validar os nomes recebidos nas requisições.
A função devolve um `Result<String, String>`. `Ok` carrega o nome pronto para guardar. `Err` carrega uma mensagem de erro.
1. `trim()` tira os espaços do começo e do fim. Por exemplo, `" Estudar Rust "` vira `"Estudar Rust"`, com os espaços do meio preservados.
2. `is_empty()` detecta quando o nome ficou vazio. `chars().count()` mede o texto já limpo. O nome precisa ter de 1 a 200 caracteres. Por exemplo, `á` conta como um, mesmo ocupando mais de um byte.
3. `to_owned()` transforma o trecho devolvido por `trim()` em uma `String` que a tarefa pode guardar.
::: glossary
- {glossary result}
- {glossary strings}
- {glossary to_owned}
- {glossary to_string}
:::

## 4. Acrescente a validação da descrição {#4-acrescente-a-validacao-da-descricao}
```rust title="src/features/task/domain/task.rs"
const MAX_NAME_LENGTH: usize = 200;
const MAX_DESCRIPTION_LENGTH: usize = 5_000;

#[derive(Debug, Clone)]
pub struct Task {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
}

pub fn validate_name(value: String) -> Result<String, String> {
    let value = value.trim();

    if value.is_empty() {
        return Err("o nome da tarefa não pode ser vazio".to_string());
    }

    if value.chars().count() > MAX_NAME_LENGTH {
        return Err(format!(
            "o nome não pode exceder {MAX_NAME_LENGTH} caracteres"
        ));
    }

    Ok(value.to_owned())
}

pub fn validate_description(value: String) -> Result<String, String> {
    if value.chars().count() > MAX_DESCRIPTION_LENGTH {
        return Err(format!(
            "a descrição não pode exceder {MAX_DESCRIPTION_LENGTH} caracteres"
        ));
    }

    Ok(value)
}
```
A função nova, `validate_description`, recebe o texto de uma descrição que está presente. Ela só verifica o limite de 5.000 caracteres. Se estiver dentro do limite, devolve o mesmo texto, com os espaços e as quebras de linha preservados. Uma string vazia também é válida. A função é pública para que o HTTP possa conferir a descrição antes de criar a tarefa.

## 5. Use as validações ao criar a tarefa {#5-use-as-validacoes-ao-criar-a-tarefa}
```rust title="src/features/task/domain/task.rs"
const MAX_NAME_LENGTH: usize = 200;
const MAX_DESCRIPTION_LENGTH: usize = 5_000;

#[derive(Debug, Clone)]
pub struct Task {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
}

impl Task {
    pub fn new(id: String, name: String, description: Option<String>) -> Result<Self, String> {
        let name = validate_name(name)?;

        let description = match description {
            Some(text) => Some(validate_description(text)?),
            None => None,
        };

        Ok(Self {
            id,
            name,
            description,
        })
    }
}

pub fn validate_name(value: String) -> Result<String, String> {
    let value = value.trim();

    if value.is_empty() {
        return Err("o nome da tarefa não pode ser vazio".to_string());
    }

    if value.chars().count() > MAX_NAME_LENGTH {
        return Err(format!(
            "o nome não pode exceder {MAX_NAME_LENGTH} caracteres"
        ));
    }

    Ok(value.to_owned())
}

pub fn validate_description(value: String) -> Result<String, String> {
    if value.chars().count() > MAX_DESCRIPTION_LENGTH {
        return Err(format!(
            "a descrição não pode exceder {MAX_DESCRIPTION_LENGTH} caracteres"
        ));
    }

    Ok(value)
}
```
Agora `Task::new` reúne os passos da criação. O `pub` em `pub fn new` permite que outro módulo crie uma tarefa por esse caminho e aplique as validações. `Result<Self, String>` indica que o sucesso contém uma `Task`, pois `Self` é o nome do tipo dentro de `impl Task`.
Em `validate_name(name)?`, o `?` pega o nome limpo quando recebe `Ok`. Se receber `Err`, encerra a função e devolve esse erro. Depois, o `match` valida o texto no caso de `Some(text)` e mantém `None` quando a descrição está ausente. Com os dados prontos, `Ok(Self { ... })` devolve a tarefa.
::: glossary
- {glossary result}
- {glossary option}
- {glossary question_mark}
:::

## 6. Acrescente e rode os primeiros testes {#6-acrescente-e-rode-os-primeiros-testes}
### `src/features/task/domain/task.rs` {#src-features-task-domain-task-rs}
```rust title="src/features/task/domain/task.rs"
const MAX_NAME_LENGTH: usize = 200;
const MAX_DESCRIPTION_LENGTH: usize = 5_000;

#[derive(Debug, Clone)]
pub struct Task {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
}

impl Task {
    pub fn new(id: String, name: String, description: Option<String>) -> Result<Self, String> {
        let name = validate_name(name)?;

        let description = match description {
            Some(text) => Some(validate_description(text)?),
            None => None,
        };

        Ok(Self {
            id,
            name,
            description,
        })
    }
}

pub fn validate_name(value: String) -> Result<String, String> {
    let value = value.trim();

    if value.is_empty() {
        return Err("o nome da tarefa não pode ser vazio".to_string());
    }

    if value.chars().count() > MAX_NAME_LENGTH {
        return Err(format!(
            "o nome não pode exceder {MAX_NAME_LENGTH} caracteres"
        ));
    }

    Ok(value.to_owned())
}

pub fn validate_description(value: String) -> Result<String, String> {
    if value.chars().count() > MAX_DESCRIPTION_LENGTH {
        return Err(format!(
            "a descrição não pode exceder {MAX_DESCRIPTION_LENGTH} caracteres"
        ));
    }

    Ok(value)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn trims_name_and_preserves_internal_spaces() {
        let name =
            validate_name("  Estudar  Rust  ".to_string()).expect("o nome deveria ser válido");

        assert_eq!(name, "Estudar  Rust");
    }

    #[test]
    fn rejects_empty_and_whitespace_only_names() {
        for value in ["", " ", "\t\n"] {
            assert!(validate_name(value.to_string()).is_err());
        }
    }

    #[test]
    fn counts_name_characters_instead_of_bytes() {
        let text = "á".repeat(MAX_NAME_LENGTH);

        let name = validate_name(format!("  {text}  ")).expect("o limite deveria ser aceito");

        assert_eq!(name, text);
        assert!(validate_name(format!("{text}á")).is_err());
    }

    #[test]
    fn preserves_description_formatting() {
        let text = "  Ler sobre Rust\nFazer exercícios  ";

        let description =
            validate_description(text.to_string()).expect("a descrição deveria ser válida");

        assert_eq!(description, text);
    }

    #[test]
    fn enforces_description_length_without_trimming() {
        let text = "🦀".repeat(MAX_DESCRIPTION_LENGTH);

        let description = validate_description(text.clone()).expect("o limite deveria ser aceito");

        assert_eq!(description, text);
        assert!(validate_description(format!("{text} ")).is_err());
    }

    #[test]
    fn creates_task_with_validated_fields() {
        let task = Task::new(
            "task-1".to_string(),
            "  Estudar Rust  ".to_string(),
            Some("Ler sobre ownership".to_string()),
        )
        .expect("a tarefa deveria ser criada");

        assert_eq!(task.id, "task-1");
        assert_eq!(task.name, "Estudar Rust");
        assert_eq!(task.description, Some("Ler sobre ownership".to_string()));
    }

    #[test]
    fn accepts_absent_and_empty_descriptions() {
        for description in [None, Some(String::new())] {
            let task = Task::new(
                "task-1".to_string(),
                "Estudar Rust".to_string(),
                description.clone(),
            )
            .expect("a tarefa deveria ser criada");

            assert_eq!(task.description, description);
        }
    }

    #[test]
    fn rejects_task_with_invalid_name() {
        let result = Task::new("task-1".to_string(), "   ".to_string(), None);

        assert!(result.is_err());
    }

    #[test]
    fn rejects_task_with_description_above_limit() {
        let result = Task::new(
            "task-1".to_string(),
            "Estudar Rust".to_string(),
            Some("a".repeat(MAX_DESCRIPTION_LENGTH + 1)),
        );

        assert!(result.is_err());
    }
}
```
O bloco `mod tests` entrou no fim do arquivo. `#[cfg(test)]` inclui esse bloco quando o projeto é compilado para executar os testes. Cada função marcada com `#[test]` vira um caso que o Cargo executa.
No primeiro teste, `assert_eq!` compara o nome limpo com o texto esperado. Os demais conferem nomes inválidos, limites de tamanho e a diferença entre uma descrição vazia e uma descrição ausente.
Com todos os arquivos salvos, rode este comando dentro de `api_01`.
```bash title="Terminal"
cargo test
```
O Cargo compila o projeto e executa os testes. No resumo do terminal, procure `9 passed`, que indica **9 testes aprovados**.
::: glossary
- {glossary cfg_test}
- {glossary macro_bang}
:::

## 7. Confira sua árvore de arquivos {#7-confira-sua-arvore-de-arquivos}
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
    │   │       ├── domain/
    │   │       │   ├── mod.rs
    │   │       │   └── task.rs
    │   │       └── mod.rs
    │   └── main.rs
    └── target/
```
Os testes que você acabou de rodar ficam dentro de `task.rs`, no bloco `mod tests`.
