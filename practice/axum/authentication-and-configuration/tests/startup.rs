use std::{fs, net::TcpListener, process::Output};

mod support;
use crate::support::directory::{TEST_JWT_SECRET, TestDirectory};

fn assert_startup_failure(output: Output, expected: &[&str]) -> String {
    let stderr = String::from_utf8(output.stderr).expect("stderr deveria ser texto válido");
    assert_eq!(output.status.code(), Some(1), "{stderr}");
    assert!(
        stderr.contains("não foi possível executar a API:"),
        "{stderr}"
    );
    assert!(stderr.contains("causado por:"), "{stderr}");
    assert!(!stderr.contains("panicked at"), "{stderr}");
    for message in expected {
        assert!(
            stderr.contains(message),
            "mensagem ausente: {message}; stderr: {stderr}"
        );
    }
    stderr
}

#[test]
fn invalid_configuration_reports_variable_without_panicking() {
    for (variable, value) in [
        ("API_BIND_ADDRESS", "invalid"),
        ("API_ALLOWED_HOSTS", ""),
        ("API_ALLOWED_HOSTS", "*"),
        ("API_ALLOWED_HOSTS", "localhost:8000"),
        ("DATABASE_PATH", ""),
        ("CORS_ALLOWED_ORIGINS", ""),
        ("RUST_LOG", "["),
    ] {
        let directory = TestDirectory::new();
        let output = directory
            .command()
            .env(variable, value)
            .output()
            .expect("a API deveria ser executada");

        assert_startup_failure(output, &[variable]);
    }
}

#[test]
fn invalid_dotenv_reports_failure_without_disclosing_jwt_secret() {
    for (content, reason) in [
        (
            format!("JWT_SECRET=\"{TEST_JWT_SECRET}\n"),
            "sintaxe inválida no índice",
        ),
        (
            format!("JWT_SECRET={TEST_JWT_SECRET}\0\n"),
            "o arquivo contém um byte nulo",
        ),
    ] {
        let directory = TestDirectory::new();
        fs::write(directory.path().join(".env"), content)
            .expect("o arquivo de teste deveria ser criado");
        let output = directory
            .command()
            .env_remove("JWT_SECRET")
            .output()
            .expect("a API deveria ser executada");

        let stderr = assert_startup_failure(
            output,
            &["não foi possível carregar o arquivo .env", reason],
        );
        assert!(!stderr.contains(TEST_JWT_SECRET));
    }
}

#[cfg(unix)]
#[test]
fn non_unicode_jwt_secret_reports_variable_without_disclosing_its_value() {
    use std::{ffi::OsString, os::unix::ffi::OsStringExt};

    let mut value = TEST_JWT_SECRET.as_bytes().to_vec();
    value.push(0xff);
    let directory = TestDirectory::new();
    fs::write(
        directory.path().join(".env"),
        format!("JWT_SECRET={TEST_JWT_SECRET}\n"),
    )
    .expect("o arquivo de teste deveria ser criado");
    let output = directory
        .command()
        .env("JWT_SECRET", OsString::from_vec(value))
        .output()
        .expect("a API deveria ser executada");

    let stderr = assert_startup_failure(output, &["JWT_SECRET", "Unicode válido"]);
    assert!(!stderr.contains(TEST_JWT_SECRET));
}

#[test]
fn unknown_argument_is_rejected_before_loading_configuration() {
    let directory = TestDirectory::new();
    let output = directory
        .command()
        .arg("export-openpai")
        .env("API_BIND_ADDRESS", "inválido")
        .output()
        .expect("a API deveria ser executada");

    let stderr = String::from_utf8(output.stderr).expect("stderr deveria ser texto válido");
    assert_eq!(output.status.code(), Some(1), "{stderr}");
    assert!(stderr.contains("argumento desconhecido"), "{stderr}");
    assert!(
        stderr.contains("uso: todo-api [export-openapi <arquivo>]"),
        "{stderr}"
    );
    assert!(!stderr.contains("API_BIND_ADDRESS"), "{stderr}");
}

#[test]
fn database_failure_reports_path_and_cause_without_panicking() {
    let directory = TestDirectory::new();
    let output = directory
        .command()
        .env("DATABASE_PATH", "missing/todo.db")
        .output()
        .expect("a API deveria ser executada");

    assert_startup_failure(
        output,
        &["não foi possível inicializar o banco em missing/todo.db"],
    );
}

#[test]
fn occupied_port_reports_address_and_cause_without_panicking() {
    let listener =
        TcpListener::bind("127.0.0.1:0").expect("a porta de teste deveria ser reservada");
    let address = listener
        .local_addr()
        .expect("o endereço deveria estar disponível");
    let directory = TestDirectory::new();
    let output = directory
        .command()
        .env("API_BIND_ADDRESS", address.to_string())
        .env("DATABASE_PATH", ":memory:")
        .output()
        .expect("a API deveria ser executada");

    assert_startup_failure(output, &["API_BIND_ADDRESS", &address.to_string()]);
}
