import { Card } from "~/components/ui/card"
import { Glossary } from "~/components/glossary/Glossary"
import { Code, CodeExample } from "~/components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "~/components/lesson/Lesson"
import { LessonLayout } from "~/components/lesson/LessonLayout"
import { LessonPagination } from "~/components/lesson/LessonPagination"
import { LessonReview } from "~/components/lesson/LessonReview"
import { usePageMetadata } from "~/usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Testar inicialização, conexão e encerramento",
  "Executar Cargo test, fmt e Clippy no projeto completo"
]

const chapters = [
  { id: "declare-as-dependencias-desta-etapa", title: "1. Declare as dependências desta etapa" },
  { id: "crie-os-caminhos-desta-etapa", title: "2. Crie os caminhos desta etapa" },
  { id: "declare-os-modulos", title: "3. Declare os módulos" },
  { id: "prepare-a-infraestrutura-dos-testes-de-processo", title: "4. Prepare a infraestrutura dos testes de processo" },
  { id: "verifique-inicializacao-e-contrato", title: "5. Verifique inicialização e contrato" },
  { id: "verifique-rede-e-encerramento", title: "6. Verifique rede e encerramento" },
  { id: "teste-hosts-e-encerramento", title: "7. Verifique destinos e encerramento no processo" },
  { id: "rode-as-verificacoes-finais", title: "8. Rode as verificações finais" },
  { id: "confira-os-arquivos-desta-aula", title: "9. Confira os arquivos desta aula" },
  { id: "encerre-o-projeto", title: "10. Encerre o projeto" },
  { id: "confira-sua-compreensao", title: "11. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("quality")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Os testes do router são rápidos porque chamam a aplicação diretamente. Vamos completar a verificação abrindo o binário em outro processo, da mesma forma que ele vai rodar no terminal.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Confirme o que acontece ao iniciar o binário real</p>
            <ol class="grid gap-1">
              <li>Suba processos de teste isolados.</li>
              <li>Observe configuração, resposta de rede e encerramento.</li>
              <li>Rode as verificações de formatação, comportamento e lints.</li>
            </ol>
          </Card>
          <Chapter {...chapters[0]}>
            <p>Abra o manifesto na raiz de <code>authentication-and-configuration</code>. Ao executar <code>cargo test</code> ou <code>cargo run</code>, o Cargo resolve as versões e baixa o que precisa para compilar.</p>
            <Subchapter title={<code>Cargo.toml</code>}>
              <p>Atualize o manifesto com as dependências desta etapa. Use esta versão completa para manter as crates e as features que as aulas anteriores usam.</p>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "todo-api"
version = "0.1.0"
edition = "2024"

[dependencies]
argon2 = { version = "0.5.3", features = ["std"] }
axum = "0.8.9"
axum-server = "0.9.2"
dotenvy = "0.15.7"
jsonwebtoken = { version = "10.4.0", default-features = false, features = ["rust_crypto"] }
serde = { version = "1.0.229", features = ["derive"] }
serde_json = "1.0.154"
sha2 = "0.10.9"
sqlx = { version = "0.9.1", default-features = false, features = ["runtime-tokio", "sqlite", "macros", "migrate"] }
thiserror = "2.0.21"
tokio = { version = "1.54.1", features = ["macros", "rt-multi-thread", "net", "signal", "time", "sync"] }
tower = { version = "0.5.3", features = ["util"] }
tower-http = { version = "0.7.1", features = ["cors", "timeout", "trace"] }
tracing = "0.1.44"
tracing-subscriber = { version = "0.3.23", features = ["env-filter"] }
url = "2.5.8"
utoipa = "6"
utoipa-axum = "0.3"
uuid = { version = "1.29.2", features = ["v4"] }

[dev-dependencies]
futures-util = "0.3"
tempfile = "3.27.0"
tokio = { version = "1.54.1", features = ["test-util"] }

[target."cfg(unix)".dev-dependencies]
nix = { version = "0.31.3", default-features = false, features = ["signal"] }
`}</Code>
            </Subchapter>
            <p>Nos testes Unix, habilitamos <code>signal</code> de <code>nix</code> para enviar sinais ao binário real. Desativamos as features padrão e selecionamos a parte usada pelos cenários de encerramento.</p>
            <Glossary terms={["cargo", "cargo_features"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Na pasta do projeto, prepare só os diretórios dos arquivos desta aula.</p>
            <Code language="bash">{`mkdir -p tests/support
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Antes de preencher os arquivos, crie ou substitua integralmente as declarações na ordem abaixo. O compilador encontra os arquivos quando a etapa estiver completa.</p>
            <Subchapter title={<code>tests/support/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>directory</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="tests/support/mod.rs" checkpoint>{`pub mod directory;
`}</Code>
              <p>Reúna os módulos de apoio usados pelos testes que iniciam o binário em outro processo.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Cada processo de teste usa um diretório temporário e configuração própria. Declare o suporte antes de escrever os testes que abrem conexões e enviam dados de verdade.</p>
            <Subchapter title={<code>tests/support/directory.rs</code>}>
              <p>Cada processo de teste precisa dos seus próprios arquivos. Crie um diretório temporário que possa ser removido ao fim do cenário.</p>
              <Code language="rust" path="tests/support/directory.rs" checkpoint>{`use std::{path::Path, process::Command};
use tempfile::TempDir;

pub const TEST_JWT_SECRET: &str =
    "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f";

pub struct TestDirectory(TempDir);

impl TestDirectory {
    pub fn new() -> Self {
        let directory = tempfile::Builder::new()
            .prefix("todo-startup-")
            .tempdir()
            .expect("o diretório de teste deveria ser criado");
        Self(directory)
    }

    pub fn path(&self) -> &Path {
        self.0.path()
    }

    pub fn command(&self) -> Command {
        let mut command = Command::new(env!("CARGO_BIN_EXE_todo-api"));
        command.current_dir(self.path());
        for variable in [
            "API_BIND_ADDRESS",
            "API_ALLOWED_HOSTS",
            "DATABASE_PATH",
            "CORS_ALLOWED_ORIGINS",
            "RUST_LOG",
        ] {
            command.env_remove(variable);
        }
        command.env("JWT_SECRET", TEST_JWT_SECRET);
        command
    }
}
`}</Code>
              <p>O diretório temporário contém a configuração e a base do processo de teste. Mantê-lo vivo até o fim evita que a limpeza remova o banco em uso.</p>
            </Subchapter>
            <Subchapter title={<code>tests/support/http.rs</code>}>
              <p>Os testes de processo vão conversar com um listener real. Prepare as chamadas auxiliares para enviar pedidos e interpretar a resposta de rede.</p>
              <Code language="rust" path="tests/support/http.rs" checkpoint>{`//! Leitor HTTP/1 de testes para respostas UTF-8 com Content-Length.
//! Os cenários de transmissão parcial continuam trabalhando com bytes diretamente.
use std::io::BufRead;

pub struct HttpResponse {
    pub status: u16,
    pub body: String,
}

pub fn read_response(reader: &mut impl BufRead) -> HttpResponse {
    let mut line = String::new();
    assert!(
        reader
            .read_line(&mut line)
            .expect("o status deveria ser legível")
            > 0,
        "a conexão encerrou sem uma resposta HTTP"
    );
    let status = line
        .split_whitespace()
        .nth(1)
        .expect("o status deveria existir")
        .parse()
        .expect("o status deveria ser numérico");
    let mut length = None;
    loop {
        line.clear();
        assert!(
            reader
                .read_line(&mut line)
                .expect("o cabeçalho deveria ser legível")
                > 0,
            "os cabeçalhos deveriam estar completos"
        );
        if line == "\\r\\n" {
            break;
        }
        if let Some(value) = line.to_ascii_lowercase().strip_prefix("content-length:") {
            length = Some(
                value
                    .trim()
                    .parse::<usize>()
                    .expect("o tamanho deveria ser válido"),
            );
        }
    }
    // Respostas provisórias e estes status não transportam um corpo.
    let length = if status < 200 || status == 204 || status == 304 {
        0
    } else {
        length.expect("o leitor de testes requer Content-Length")
    };
    assert!(length <= 1024 * 1024, "resposta de teste acima de 1 MiB");
    let mut body = vec![0; length];
    reader
        .read_exact(&mut body)
        .expect("o corpo deveria estar completo");
    HttpResponse {
        status,
        body: String::from_utf8(body).expect("o corpo deveria ser UTF-8"),
    }
}
`}</Code>
              <p>Este apoio usa TCP local para escrever a requisição e ler a resposta. Assim os testes controlam como cabeçalhos e corpo chegam pela conexão.</p>
            </Subchapter>
            <Subchapter title={<code>tests/support/server.rs</code>}>
              <p>Os casos precisam iniciar o binário e saber quando ele está pronto. Reúna o preparo do ambiente, a leitura da porta e a limpeza do processo.</p>
              <Code language="rust" path="tests/support/server.rs" checkpoint>{`use std::{
    io::{BufRead, BufReader},
    net::{SocketAddr, TcpStream},
    process::{Child, Stdio},
    sync::mpsc::{self, Receiver},
    thread,
    time::{Duration, Instant},
};

use crate::support::directory::TestDirectory;
use nix::{
    sys::signal::{Signal, kill},
    unistd::Pid,
};

const TIMEOUT: Duration = Duration::from_secs(5);

pub struct TestServer {
    child: Child,
    logs: Receiver<String>,
    address: SocketAddr,
    _directory: TestDirectory,
}

impl TestServer {
    pub fn start() -> Self {
        let directory = TestDirectory::new();
        let mut child = directory
            .command()
            .env("API_BIND_ADDRESS", "127.0.0.1:0")
            .env("DATABASE_PATH", ":memory:")
            .env("RUST_LOG", "info")
            .env("NO_COLOR", "1")
            .stdout(Stdio::null())
            .stderr(Stdio::piped())
            .spawn()
            .expect("a API deveria iniciar");
        let stderr = child
            .stderr
            .take()
            .expect("stderr deveria estar disponível");
        let (sender, logs) = mpsc::channel();
        thread::spawn(move || {
            for line in BufReader::new(stderr).lines().map_while(Result::ok) {
                if sender.send(line).is_err() {
                    break;
                }
            }
        });
        let mut server = Self {
            child,
            logs,
            address: SocketAddr::from(([127, 0, 0, 1], 0)),
            _directory: directory,
        };
        let log = server.wait_for_log("API iniciada");
        server.address = log
            .split("address=")
            .nth(1)
            .expect("o log deveria conter o endereço")
            .trim()
            .parse()
            .expect("o endereço deveria ser válido");
        server
    }

    pub fn connect(&self) -> TcpStream {
        let stream =
            TcpStream::connect_timeout(&self.address, TIMEOUT).expect("a conexão deveria abrir");
        stream
            .set_read_timeout(Some(TIMEOUT))
            .expect("o timeout deveria ser configurado");
        stream
            .set_write_timeout(Some(TIMEOUT))
            .expect("o timeout deveria ser configurado");
        stream
    }

    pub fn signal(&self, signal: Signal) {
        let pid = self
            .child
            .id()
            .try_into()
            .expect("o PID deveria caber em um inteiro de processo");
        kill(Pid::from_raw(pid), signal).expect("o sinal deveria ser enviado");
    }

    pub fn wait_for_log(&self, message: &str) -> String {
        let deadline = Instant::now() + TIMEOUT;
        loop {
            let line = self
                .logs
                .recv_timeout(deadline.saturating_duration_since(Instant::now()))
                .expect("o log esperado deveria chegar antes do timeout");
            if line.contains(message) {
                return line;
            }
        }
    }

    pub fn assert_running(&mut self) {
        assert!(
            self.child
                .try_wait()
                .expect("o estado do processo deveria ser legível")
                .is_none()
        );
    }

    pub fn assert_successful_exit(&mut self) {
        let deadline = Instant::now() + TIMEOUT;
        loop {
            if let Some(status) = self
                .child
                .try_wait()
                .expect("o processo deveria ser consultado")
            {
                assert_eq!(status.code(), Some(0));
                break;
            }
            assert!(
                Instant::now() < deadline,
                "o processo deveria encerrar antes do timeout"
            );
            thread::sleep(Duration::from_millis(10));
        }
        self.wait_for_log("API encerrada");
    }
}

impl Drop for TestServer {
    fn drop(&mut self) {
        let _ = self.child.kill();
        let _ = self.child.wait();
    }
}
`}</Code>
              <p>O helper inicia o executável gerado pelo Cargo, prepara o ambiente de estudo e espera a API abrir a porta. Quando o teste acaba, o processo também é recolhido.</p>
            </Subchapter>
            <Subchapter title={<code>tests/support/bearer.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>tests/support/bearer.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="tests/support/bearer.rs" checkpoint>{`use std::io::{BufReader, Write};

use serde_json::Value;

use crate::{
    http::{HttpResponse, read_response},
    server::TestServer,
};

pub fn test_bearer(server: &TestServer) -> String {
    let signup = post(
        server,
        "/signup",
        r#"{"name":"Fixture","email":"fixture@example.test","password":"senha-de-teste"}"#,
    );
    assert_eq!(signup.status, 201, "{}", signup.body);

    let signin = post(
        server,
        "/signin",
        r#"{"email":"fixture@example.test","password":"senha-de-teste"}"#,
    );
    assert_eq!(signin.status, 200, "{}", signin.body);

    let body: Value = serde_json::from_str(&signin.body).unwrap();
    format!("Bearer {}", body["access_token"].as_str().unwrap())
}

fn post(server: &TestServer, path: &str, body: &str) -> HttpResponse {
    let mut stream = server.connect();
    write!(
        stream,
        "POST {path} HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: close\\r\\nContent-Type: application/json\\r\\nContent-Length: {}\\r\\n\\r\\n{body}",
        body.len()
    )
    .unwrap();
    read_response(&mut BufReader::new(stream))
}
`}</Code>
              <p>O helper cadastra e autentica uma conta usando o servidor real. O Bearer devolvido permite que os testes enviem chamadas protegidas pela rede.</p>
            </Subchapter>
            <CodeExample language="text" title="Uma execução de teste isolada">{`diretório temporário → configuração e banco de teste → binário → porta local → limpeza
`}</CodeExample>
            <p>Os auxiliares preparam a execução e leem as respostas do processo. Cada caso controla seus próprios arquivos e o processo que iniciou.</p>
            <Glossary terms={["tests", "http_tests", "tcp_listener", "environment_variables"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Acione o binário com entradas válidas e inválidas. Os testes também conferem a exportação para um arquivo sem levantar o servidor.</p>
            <Subchapter title={<code>tests/startup.rs</code>}>
              <p>Inicie o binário com entradas controladas e observe o código de saída e o diagnóstico que outro processo consegue ler.</p>
              <Code language="rust" path="tests/startup.rs" checkpoint>{`use std::{fs, net::TcpListener, process::Output};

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
            format!("JWT_SECRET=\\"{TEST_JWT_SECRET}\\n"),
            "sintaxe inválida no índice",
        ),
        (
            format!("JWT_SECRET={TEST_JWT_SECRET}\\0\\n"),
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
        format!("JWT_SECRET={TEST_JWT_SECRET}\\n"),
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
`}</Code>
              <p>Este arquivo verifica 6 cenários, entre eles <code>invalid_configuration_reports_variable_without_panicking</code>, <code>invalid_dotenv_reports_failure_without_disclosing_jwt_secret</code>, <code>non_unicode_jwt_secret_reports_variable_without_disclosing_its_value</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>tests/openapi.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>tests/openapi.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="tests/openapi.rs" checkpoint>{`use std::{fs, process::Command};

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
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>exports_openapi_without_starting_the_server_or_opening_a_database</code>, <code>reports_failure_when_the_output_cannot_be_written</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="text" title="Dois caminhos do mesmo binário">{`Execução normal → valida configuração e inicia servidor
export-openapi → grava a especificação e termina
`}</CodeExample>
            <p>Os testes observam código de saída e efeitos no disco. A exportação precisa funcionar sem iniciar o servidor ou abrir o banco de produção.</p>
            <Glossary terms={["tests", "openapi", "environment_variables"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Nos testes exclusivos de Unix, use conexões locais e sinais para observar o comportamento do processo em execução. Depois confira o conjunto inteiro, das regras de domínio ao binário.</p>
            <Subchapter title={<code>tests/connections.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>tests/connections.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="tests/connections.rs" checkpoint>{`#![cfg(unix)]

use nix::sys::signal::Signal;

use std::{
    io::{self, BufReader, Read, Write},
    net::TcpStream,
    time::Duration,
};

#[path = "support/http.rs"]
mod http;
#[path = "support/server.rs"]
mod server;
mod support;
use crate::{http::read_response, server::TestServer};

fn health(client: &mut BufReader<TcpStream>, close: bool) {
    write!(
        client.get_mut(),
        "GET /health HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: {}\\r\\n\\r\\n",
        if close { "close" } else { "keep-alive" }
    )
    .expect("a requisição deveria ser enviada");
    let response = read_response(client);
    assert_eq!(response.status, 200);
    assert_eq!(response.body, "API funcionando");
}

#[test]
fn keeps_64_connections_rejects_excess_and_reuses_released_capacity() {
    let mut server = TestServer::start();
    let mut clients = Vec::new();
    for _ in 0..64 {
        let mut client = BufReader::new(server.connect());
        health(&mut client, false);
        clients.push(client);
    }
    let mut extra = server.connect();
    extra
        .set_read_timeout(Some(Duration::from_secs(2)))
        .expect("o timeout deveria ser configurado");
    let mut byte = [0];
    match extra.read(&mut byte) {
        Ok(0) => {}
        Err(error) if error.kind() == io::ErrorKind::ConnectionReset => {}
        other => panic!("a conexão excedente deveria ser encerrada imediatamente: {other:?}"),
    }

    let mut closing = clients.pop().expect("deveria haver uma conexão");
    health(&mut closing, true);
    assert_eq!(
        closing.read(&mut byte).expect("a conexão deveria encerrar"),
        0
    );
    let mut replacement = BufReader::new(server.connect());
    health(&mut replacement, true);
    drop(clients);
    server.assert_running();
    server.signal(Signal::SIGTERM);
    server.assert_successful_exit();
}
`}</Code>
              <p>O teste <code>keeps_64_connections_rejects_excess_and_reuses_released_capacity</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <Subchapter title={<code>tests/header_timeout.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>tests/header_timeout.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="tests/header_timeout.rs" checkpoint>{`#![cfg(unix)]

use nix::sys::signal::Signal;

use std::{
    io::{BufReader, Read, Write},
    net::TcpStream,
    thread,
    time::Duration,
};

#[path = "support/bearer.rs"]
mod bearer;
#[path = "support/http.rs"]
mod http;
#[path = "support/server.rs"]
mod server;
mod support;
use crate::{bearer::test_bearer, http::read_response, server::TestServer};

fn assert_header_timeout(mut stream: TcpStream) {
    stream
        .set_read_timeout(Some(Duration::from_secs(15)))
        .expect("o timeout de leitura deveria ser configurado");
    let mut response = String::new();
    stream
        .read_to_string(&mut response)
        .expect("o servidor deveria encerrar a conexão antes do timeout de leitura");

    // O timeout ocorre antes do Router e pode encerrar sem uma resposta HTTP.
    assert!(
        response.is_empty() || response.starts_with("HTTP/1.1 408"),
        "a requisição incompleta não deveria ser processada: {response}"
    );
}

fn stop_server(mut server: TestServer) {
    server.assert_running();
    server.signal(Signal::SIGTERM);
    server.assert_successful_exit();
}

#[test]
fn closes_idle_connections_and_incomplete_headers() {
    let server = TestServer::start();
    let idle = server.connect();
    let mut incomplete = server.connect();
    incomplete
        .write_all(b"GET /health HTTP/1.1\\r\\nHost: localhost\\r\\nX-Incomplete: ")
        .expect("os cabeçalhos parciais deveriam ser enviados");

    assert_header_timeout(idle);
    assert_header_timeout(incomplete);
    stop_server(server);
}

#[test]
fn receiving_header_chunks_does_not_reset_deadline() {
    let server = TestServer::start();
    let mut stream = server.connect();
    stream
        .write_all(b"GET /health HTTP/1.1\\r\\nHost: localhost\\r\\nX-Incomplete: ")
        .expect("os cabeçalhos parciais deveriam ser enviados");

    for _ in 0..3 {
        thread::sleep(Duration::from_secs(3));
        stream
            .write_all(b"a")
            .expect("o cabeçalho deveria continuar sendo recebido antes de 10 segundos");
    }

    // Reiniciar o prazo a cada envio manteria a conexão aberta até o segundo 19.
    stream
        .set_read_timeout(Some(Duration::from_secs(5)))
        .expect("o timeout de leitura deveria ser configurado");
    let mut response = String::new();
    stream
        .read_to_string(&mut response)
        .expect("o envio de partes não deveria prolongar o prazo dos cabeçalhos");
    assert!(response.is_empty() || response.starts_with("HTTP/1.1 408"));
    stop_server(server);
}

#[test]
fn headers_and_body_have_independent_deadlines() {
    let server = TestServer::start();
    let mut stream = server.connect();
    let body = r#"{"name":"Compras"}"#;
    let authorization = test_bearer(&server);
    write!(
        stream,
        "POST /lists HTTP/1.1\\r\\nHost: localhost\\r\\nAuthorization: {authorization}\\r\\nContent-Type: application/json\\r\\nContent-Length: {}\\r\\nConnection: close\\r\\n",
        body.len()
    )
    .expect("os cabeçalhos parciais deveriam ser enviados");

    thread::sleep(Duration::from_secs(6));
    stream
        .write_all(b"\\r\\n")
        .expect("os cabeçalhos deveriam terminar antes do prazo");
    thread::sleep(Duration::from_secs(6));
    stream
        .write_all(body.as_bytes())
        .expect("o corpo deveria terminar dentro do seu próprio prazo");

    let response = read_response(&mut BufReader::new(stream));
    assert_eq!(response.status, 201);
    assert!(response.body.contains(r#""name":"Compras""#));
    stop_server(server);
}

#[test]
fn applies_header_deadline_to_reused_connections() {
    let server = TestServer::start();
    let mut stream = server.connect();
    stream
        .write_all(b"GET /health HTTP/1.1\\r\\nHost: localhost\\r\\n\\r\\n")
        .expect("a primeira requisição deveria ser enviada");

    let mut reader = BufReader::new(stream);
    let response = read_response(&mut reader);
    assert_eq!(response.status, 200);
    assert_eq!(response.body, "API funcionando");

    reader
        .get_mut()
        .write_all(b"GET /health HTTP/1.1\\r\\nHost: localhost\\r\\nX-Incomplete: ")
        .expect("a segunda requisição deveria iniciar na mesma conexão");
    assert_header_timeout(reader.into_inner());
    stop_server(server);
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>closes_idle_connections_and_incomplete_headers</code>, <code>receiving_header_chunks_does_not_reset_deadline</code>, <code>headers_and_body_have_independent_deadlines</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "tcp_listener", "tests"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Os casos de rede já conferiram conexões e cabeçalhos. Complete a cobertura observando quais destinos são aceitos e o que o processo faz ao receber um sinal.</p>
            <Subchapter title={<code>tests/hosts.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>tests/hosts.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="tests/hosts.rs" checkpoint>{`#![cfg(unix)]

use nix::sys::signal::Signal;

use std::io::{BufReader, Write};

#[path = "support/bearer.rs"]
mod bearer;
#[path = "support/http.rs"]
mod http;
#[path = "support/server.rs"]
mod server;
mod support;
use crate::{
    bearer::test_bearer,
    http::{HttpResponse, read_response},
    server::TestServer,
};

fn request(server: &TestServer, request: &str) -> HttpResponse {
    let mut stream = server.connect();
    stream
        .write_all(request.as_bytes())
        .expect("a requisição deveria ser enviada");
    read_response(&mut BufReader::new(stream))
}

#[test]
fn rejects_untrusted_destinations_over_tcp_without_creating_lists() {
    let mut server = TestServer::start();
    for request_text in [
        "GET /lists HTTP/1.1\\r\\nHost: attacker.example\\r\\nConnection: close\\r\\n\\r\\n",
        "GET /lists HTTP/1.1\\r\\nHost: localhost.attacker.example\\r\\nConnection: close\\r\\n\\r\\n",
        "GET /lists HTTP/1.1\\r\\nHost: attacker.example\\r\\nX-Forwarded-Host: localhost\\r\\nOrigin: http://localhost:5173\\r\\nConnection: close\\r\\n\\r\\n",
    ] {
        let response = request(&server, request_text);
        assert!(response.status == 403, "{}", response.body);
        assert!(
            response.body.contains(r#""code":"host_not_allowed""#),
            "{}",
            response.body
        );
        assert!(
            !response.body.contains("API_ALLOWED_HOSTS"),
            "{}",
            response.body
        );
    }
    let body = r#"{"name":"Indevida"}"#;
    let response = request(
        &server,
        &format!(
            "POST /lists HTTP/1.1\\r\\nHost: attacker.example\\r\\nContent-Type: application/json\\r\\nContent-Length: {}\\r\\nConnection: close\\r\\n\\r\\n{body}",
            body.len()
        ),
    );
    assert!(response.status == 403, "{}", response.body);

    let response = request(
        &server,
        "GET http://attacker.example/lists HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: close\\r\\n\\r\\n",
    );
    assert!(response.status == 400, "{}", response.body);

    let response = request(
        &server,
        &format!(
            "GET /lists HTTP/1.1\\r\\nHost: localhost\\r\\nAuthorization: {}\\r\\nConnection: close\\r\\n\\r\\n",
            test_bearer(&server)
        ),
    );
    assert!(response.status == 200, "{}", response.body);
    assert!(response.body.contains(r#""items":[]"#), "{}", response.body);

    server.assert_running();
    server.signal(Signal::SIGTERM);
    server.assert_successful_exit();
}
`}</Code>
              <p>O teste <code>rejects_untrusted_destinations_over_tcp_without_creating_lists</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <Subchapter title={<code>tests/shutdown.rs</code>}>
              <p>Envie um sinal ao processo para testar seu encerramento enquanto ele pode ter trabalho em andamento.</p>
              <Code language="rust" path="tests/shutdown.rs" checkpoint>{`#![cfg(unix)]

use nix::sys::signal::Signal;

use std::io::{BufReader, Write};

#[path = "support/bearer.rs"]
mod bearer;
#[path = "support/http.rs"]
mod http;
#[path = "support/server.rs"]
mod server;
mod support;
use crate::{bearer::test_bearer, http::read_response, server::TestServer};

#[test]
fn sigint_shuts_down_idle_server_successfully() {
    let mut server = TestServer::start();

    server.signal(Signal::SIGINT);
    server.wait_for_log("encerramento solicitado");
    server.assert_successful_exit();
}

#[test]
fn sigterm_waits_for_in_flight_request_to_finish() {
    let mut server = TestServer::start();
    let mut stream = server.connect();
    let body = r#"{"name":"Compras"}"#;
    let authorization = test_bearer(&server);

    write!(stream,
        "POST /lists HTTP/1.1\\r\\nHost: localhost\\r\\nAuthorization: {authorization}\\r\\nContent-Type: application/json\\r\\nContent-Length: {}\\r\\nExpect: 100-continue\\r\\nConnection: close\\r\\n\\r\\n", body.len()
    ).expect("os cabeçalhos deveriam ser enviados");

    // O 100 Continue confirma que o handler está aguardando o corpo da requisição.
    let mut reader = BufReader::new(stream);
    assert_eq!(read_response(&mut reader).status, 100);

    server.signal(Signal::SIGTERM);
    server.wait_for_log("encerramento solicitado");
    server.assert_running();

    reader
        .get_mut()
        .write_all(body.as_bytes())
        .expect("o corpo deveria ser enviado");
    let response = read_response(&mut reader);
    assert_eq!(response.status, 201);
    assert!(response.body.contains(r#""name":"Compras""#));
    server.assert_successful_exit();
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>sigint_shuts_down_idle_server_successfully</code>, <code>sigterm_waits_for_in_flight_request_to_finish</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="text" title="Como observar o encerramento pelo lado de fora">{`inicie uma requisição → envie o sinal → aguarde a resposta → confira a saída do processo
`}</CodeExample>
            <p>Nesse cenário, o sinal começa o encerramento gracioso. A resposta comprova que o trabalho em andamento teve oportunidade de terminar.</p>
            <Glossary terms={["tests", "tcp_listener", "http_tests", "tokio"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Com todos os arquivos no lugar, execute os comandos na pasta do projeto. Os testes de processo usam sockets locais e a cobertura de sinais inclui casos específicos de Unix.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p>Confere a formatação. Se o comando apontar diferenças de espaçamento, rode cargo fmt e depois repita a checagem.</p>
            <Code language="bash">{`cargo test --all-targets
`}</Code>
            <p>Roda o binário e os testes de integração. Ao terminar, espere 275 testes em Linux. No Windows, 266 testes são executados porque a suíte inclui cenários exclusivos de Unix.</p>
            <Code language="bash">{`cargo clippy --all-targets -- -D warnings
`}</Code>
            <p>Analisa todos os alvos e trata avisos como erros. O separador -- encaminha -D warnings, que faz o comando falhar se houver avisos ativos.</p>
            <CodeExample language="text" title="Qual pergunta cada verificação responde">{`cargo fmt --check                  → confere a formatação
cargo test                         → executa os testes
cargo clippy --all-targets -- -D warnings → trata avisos como erros
`}</CodeExample>
            <p>Os comandos verificam propriedades diferentes. Quando um falhar, a saída indica se é hora de formatar, corrigir um comportamento ou investigar um diagnóstico.</p>
            <Glossary terms={["cargo_commands", "clippy", "tests"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`authentication-and-configuration/
└── Cargo.toml
tests/
├── connections.rs
├── header_timeout.rs
├── hosts.rs
├── openapi.rs
├── shutdown.rs
└── startup.rs
tests/support/
├── bearer.rs
├── directory.rs
├── http.rs
├── mod.rs
└── server.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>Volte ao experimento com duas contas. Um token revogado recebeu 401 e um token válido para a conta errada recebeu 404. Entre a requisição e a resposta, o middleware confirmou a sessão e o banco aplicou a propriedade na própria operação.</p>
            <p>Você construiu esse fluxo inteiro, dos tipos de domínio à execução pela rede. Obrigado por acompanhar o curso.</p>
          </Chapter>
          <Chapter {...chapters[10]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
