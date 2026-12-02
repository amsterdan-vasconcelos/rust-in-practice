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
