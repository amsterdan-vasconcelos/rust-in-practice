# 01 — Entidade Task, strings e validações

[Índice da trilha](../README.md)

Pré-requisito: [Criar o projeto e entender o Cargo](00-project.md).

## Objetivo

- Separar regras de negócio
- Usar String, Option e Result
- Testar limites e normalização

## Construção

Agora criamos a única feature desta versão: `task`. Seus campos são `id: String`, `name: String` e `description: Option<String>`. Não há lista nem relacionamento com outra entidade.

```bash
mkdir -p src/features/task/domain
```

O domínio aplica regras sem conhecer HTTP ou banco. O nome recebe trim, precisa ter de 1 a 200 valores Unicode contados por `chars()`. A descrição permite ausência e texto vazio, preserva espaços/quebras de linha e aceita até 5.000 valores Unicode. `None` e `Some(String::new())` são situações diferentes.

`Task::new` centraliza a construção validada. Os campos continuam públicos: alguém ainda pode construir ou alterar a struct sem passar pelo construtor. Nesta versão seguimos a convenção de usar o construtor. Essa limitação será uma motivação concreta para discutir newtypes ou encapsulamento numa versão futura.

Não instalamos `thiserror`, `uuid`, Serde ou frameworks. Os erros são strings.

## Arquivos deste checkpoint

Todos os caminhos são relativos à raiz da API 01. Substitua cada arquivo pelo bloco completo; arquivos não listados permanecem como na aula anterior.

### [src/features/mod.rs](../../src/features/mod.rs)

<!-- file: src/features/mod.rs -->
```rust
pub mod task;
```

### [src/features/task/domain/mod.rs](../../src/features/task/domain/mod.rs)

<!-- file: src/features/task/domain/mod.rs -->
```rust
pub mod task;
```

### [src/features/task/domain/task.rs](../../src/features/task/domain/task.rs)

<!-- file: src/features/task/domain/task.rs -->
```rust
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

### [src/features/task/mod.rs](../../src/features/task/mod.rs)

<!-- file: src/features/task/mod.rs -->
```rust
pub mod domain;
```

### [src/main.rs](../../src/main.rs)

<!-- file: src/main.rs -->
```rust
mod features;

fn main() {
    println!("Hello, world!");
}
```

## Verificar antes de avançar

```bash
cargo fmt --check
cargo test
```

Resultado esperado: **9 testes passando**. Uma execução com zero testes não comprova esta etapa. Confira as declarações de módulos e os blocos `#[cfg(test)]`.

Próxima aula: [O contrato de persistência](02-repository-contract.md).
