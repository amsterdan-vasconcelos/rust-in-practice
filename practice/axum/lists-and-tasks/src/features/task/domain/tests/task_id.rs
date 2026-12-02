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
