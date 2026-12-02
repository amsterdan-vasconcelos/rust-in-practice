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
