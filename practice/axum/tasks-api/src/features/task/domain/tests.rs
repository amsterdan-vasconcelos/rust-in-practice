use crate::features::task::domain::task::{Task, validate_description, validate_name};

const NAME_LIMIT: usize = 200;
const DESCRIPTION_LIMIT: usize = 5_000;

#[test]
fn trims_name_and_preserves_internal_spaces() {
    let name = validate_name("  Estudar  Rust  ".to_string()).expect("o nome deveria ser válido");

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
    let text = "á".repeat(NAME_LIMIT);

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
    let text = "🦀".repeat(DESCRIPTION_LIMIT);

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
        Some("a".repeat(DESCRIPTION_LIMIT + 1)),
    );

    assert!(result.is_err());
}
