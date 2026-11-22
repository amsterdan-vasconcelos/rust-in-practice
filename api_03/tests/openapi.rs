use std::{fs, process::Command};

#[test]
fn exports_openapi_without_starting_the_server_or_opening_a_database() {
    let directory = tempfile::tempdir().expect("o diretório temporário deveria ser criado");
    let output = Command::new(env!("CARGO_BIN_EXE_todo-api"))
        .arg("export-openapi")
        .arg("openapi.json")
        .current_dir(directory.path())
        .env("API_BIND_ADDRESS", "inválido")
        .env("DATABASE_PATH", "missing/database.db")
        .output()
        .expect("o exportador deveria executar");

    assert!(
        output.status.success(),
        "{}",
        String::from_utf8_lossy(&output.stderr)
    );
    let json = fs::read_to_string(directory.path().join("openapi.json"))
        .expect("o arquivo OpenAPI deveria existir");
    let document: serde_json::Value =
        serde_json::from_str(&json).expect("o documento deveria conter JSON válido");
    assert_eq!(
        document["paths"]["/lists"]["get"]["operationId"],
        "listLists"
    );
    assert_eq!(
        document["paths"]["/tasks"]["post"]["operationId"],
        "createTask"
    );
    assert!(document["components"]["schemas"]["ErrorResponse"].is_object());
    assert!(!directory.path().join("missing").exists());
}

#[test]
fn reports_failure_when_the_output_cannot_be_written() {
    let directory = tempfile::tempdir().expect("o diretório temporário deveria ser criado");
    fs::create_dir(directory.path().join("openapi.json"))
        .expect("o diretório que impede a escrita deveria ser criado");
    let output = Command::new(env!("CARGO_BIN_EXE_todo-api"))
        .arg("export-openapi")
        .arg("openapi.json")
        .current_dir(directory.path())
        .output()
        .expect("o exportador deveria executar");

    assert!(!output.status.success());
    assert!(
        String::from_utf8_lossy(&output.stderr).contains("não foi possível escrever o arquivo")
    );
}
