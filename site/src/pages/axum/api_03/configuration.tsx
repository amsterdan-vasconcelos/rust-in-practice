import { Glossary } from "~/components/glossary/Glossary"
import { Code } from "~/components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "~/components/lesson/Lesson"
import { LessonLayout } from "~/components/lesson/LessonLayout"
import { LessonPagination } from "~/components/lesson/LessonPagination"
import { LessonReview } from "~/components/lesson/LessonReview"
import { usePageMetadata } from "~/usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Separar configuração de servidor, banco, HTTP e logs",
  "Validar .env, hosts e origens permitidas"
]

const chapters = [
  { id: "declare-as-dependencias-desta-etapa", title: "1. Declare as dependências desta etapa" },
  { id: "crie-os-caminhos-desta-etapa", title: "2. Crie as pastas da infraestrutura HTTP" },
  { id: "declare-os-modulos", title: "3. Declare os módulos HTTP" },
  { id: "prepare-o-formato-das-rejeicoes-http", title: "4. Prepare o formato das rejeições HTTP" },
  { id: "defina-host-e-origem", title: "5. Defina host e origem" },
  { id: "confira-as-politicas-e-as-mensagens", title: "6. Confira as políticas e as mensagens" },
  { id: "prepare-os-modulos-da-configuracao", title: "7. Prepare a pasta e os módulos de configuração" },
  { id: "valide-as-entradas-do-processo", title: "8. Valide as entradas do processo" },
  { id: "reuna-a-configuracao-da-aplicacao", title: "9. Reúna a configuração da aplicação" },
  { id: "teste-a-conversao-da-configuracao", title: "10. Teste a conversão da configuração" },
  { id: "confira-a-etapa-antes-de-continuar", title: "11. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "12. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "13. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("configuration")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Ao trocar de máquina, você pode querer outra porta ou outro arquivo de banco. Vamos ler esses valores uma vez na inicialização, validá-los e manter o segredo que assina os tokens fora do código.</p>
          <Chapter {...chapters[0]}>
            <p>Na pasta authentication-and-configuration, substitua Cargo.toml pela versão abaixo. O Cargo resolve, baixa se necessário e compila as crates quando você roda cargo test ou cargo run.</p>
            <Subchapter title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "todo-api"
version = "0.1.0"
edition = "2024"

[dependencies]
argon2 = { version = "0.5.3", features = ["std"] }
axum = "0.8.9"
dotenvy = "0.15.7"
serde = { version = "1.0.229", features = ["derive"] }
serde_json = "1.0.154"
thiserror = "2.0.21"
tokio = { version = "1.54.1", features = ["macros", "rt-multi-thread", "time", "sync"] }
tower-http = { version = "0.7.1", features = ["cors", "timeout"] }
tracing = "0.1.44"
tracing-subscriber = { version = "0.3.23", features = ["env-filter"] }
url = "2.5.8"
utoipa = "6"
uuid = { version = "1.29.2", features = ["v4"] }
`}</Code>
              <p>Este é o manifesto cumulativo. Os recursos habilitados nesta aula estão descritos a seguir.</p>
            </Subchapter>
            <p>macros habilita os testes assíncronos. rt-multi-thread fornece o runtime. time disponibiliza prazos e sync libera primitivas de coordenação.</p>
            <p>Axum fornece os tipos HTTP e, nas próximas aulas, o roteador e os extratores.</p>
            <p>dotenvy interpreta a sintaxe do .env, com comentários e valores entre aspas.</p>
            <p>A feature derive gera Serialize e Deserialize. Vamos usá-las para montar respostas e, adiante, ler o JSON de entrada.</p>
            <p>serde_json lê e grava JSON. Os testes inspecionam as respostas e o binário vai usá-la para exportar o OpenAPI.</p>
            <p>cors libera a camada de origens. timeout já entra aqui porque o conversor de erros reconhece o tipo de erro de prazo do Tower HTTP.</p>
            <p>tracing registra eventos com campos estruturados.</p>
            <p>A feature env-filter habilita EnvFilter para interpretar expressões de nível como RUST_LOG=info.</p>
            <p>url ajuda a interpretar as origens HTTP e os nomes aceitos no host.</p>
            <p>utoipa gera a descrição OpenAPI dos tipos e respostas com ToSchema.</p>
            <Glossary terms={["cargo", "cargo_features"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Comece pela infraestrutura que vai tratar erros HTTP, hosts e origens. Crie as pastas abaixo na raiz do projeto.</p>
            <Code language="bash">{`mkdir -p src/infra/http/cors
mkdir -p src/infra/http/error
mkdir -p src/infra/http/hosts
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Declare a infraestrutura no ponto de entrada e depois registre seus módulos de HTTP.</p>
            <Subchapter title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs">{`mod features;
mod infra;
mod shared;

fn main() {
    println!("Hello, world!");
}
`}</Code>
              <p>Mantenha <code>features</code> e <code>shared</code> e acrescente <code>infra</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/mod.rs</code>}>
              <Code language="rust" path="src/infra/mod.rs" checkpoint>{`pub mod http;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>http</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/mod.rs</code>}>
              <Code language="rust" path="src/infra/http/mod.rs" checkpoint>{`pub mod cors;
pub mod error;
pub mod hosts;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>cors</code>, <code>error</code>, <code>hosts</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/cors/mod.rs</code>}>
              <Code language="rust" path="src/infra/http/cors/mod.rs">{`mod config;

pub use crate::infra::http::cors::config::{CorsConfig, CorsConfigError};
`}</Code>
              <p>Declare os arquivos que compõem <code>cors</code> nesta etapa.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/error/mod.rs</code>}>
              <Code language="rust" path="src/infra/http/error/mod.rs">{`mod api_error;
mod rejections;
mod response;

pub use crate::infra::http::error::api_error::ApiError;
pub use crate::infra::http::error::response::ErrorResponse;
`}</Code>
              <p>Declare os arquivos que compõem <code>error</code> nesta etapa.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/hosts/mod.rs</code>}>
              <Code language="rust" path="src/infra/http/hosts/mod.rs">{`mod authority;
mod config;
mod validation;

pub use crate::infra::http::hosts::config::{HostsConfig, HostsConfigError};
pub use crate::infra::http::hosts::validation::validate;
`}</Code>
              <p>Declare os arquivos que compõem <code>hosts</code> nesta etapa.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Comece pelo código global que define como o cliente recebe um erro. O restante do HTTP vai reutilizar o mesmo status e o envelope JSON.</p>
            <Subchapter title={<code>src/infra/http/error/api_error.rs</code>}>
              <Code language="rust" path="src/infra/http/error/api_error.rs" checkpoint>{`use axum::http::StatusCode;

pub enum ApiError {
    Overloaded,
    InvalidHost,
    HostNotAllowed,
    RequestTimeout,
    BadRequest(String),
    InvalidJson { status: StatusCode, message: String },
    InvalidPath { status: StatusCode, message: String },
    NotFound(String),
    Conflict(String),
    MethodNotAllowed,
    ServiceUnavailable(Box<dyn std::error::Error + Send + Sync>),
    Internal(Box<dyn std::error::Error + Send + Sync>),
    Unauthorized(String),
}
`}</Code>
              <p>Este arquivo reúne os tipos e a lógica usados pelos próximos blocos do capítulo. Observe os dados que entram e o resultado que os módulos ao redor podem usar.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/error/response.rs</code>}>
              <Code language="rust" path="src/infra/http/error/response.rs" checkpoint>{`use crate::{config::http::BODY_TIMEOUT, infra::http::error::ApiError};

use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde::Serialize;

#[derive(Serialize, utoipa::ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum ErrorCode {
    Overloaded,
    InvalidHost,
    HostNotAllowed,
    RequestTimeout,
    Conflict,
    InvalidRequest,
    InvalidJson,
    InvalidPath,
    NotFound,
    MethodNotAllowed,
    ServiceUnavailable,
    InternalError,
    Unauthorized,
}

#[derive(Serialize, utoipa::ToSchema)]
pub struct ErrorResponse {
    code: ErrorCode,
    message: String,
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let (status, code, message) = match self {
            Self::Overloaded => (
                StatusCode::SERVICE_UNAVAILABLE,
                ErrorCode::Overloaded,
                "API ocupada; tente novamente".to_string(),
            ),
            Self::InvalidHost => (
                StatusCode::BAD_REQUEST,
                ErrorCode::InvalidHost,
                "host da requisição inválido".to_string(),
            ),
            Self::HostNotAllowed => (
                StatusCode::FORBIDDEN,
                ErrorCode::HostNotAllowed,
                "host não permitido".to_string(),
            ),
            Self::RequestTimeout => (
                StatusCode::REQUEST_TIMEOUT,
                ErrorCode::RequestTimeout,
                format!(
                    "o corpo da requisição deve ser recebido em até {} segundos",
                    BODY_TIMEOUT.as_secs()
                ),
            ),
            Self::BadRequest(message) => {
                (StatusCode::BAD_REQUEST, ErrorCode::InvalidRequest, message)
            }
            Self::NotFound(message) => (StatusCode::NOT_FOUND, ErrorCode::NotFound, message),
            Self::MethodNotAllowed => (
                StatusCode::METHOD_NOT_ALLOWED,
                ErrorCode::MethodNotAllowed,
                "método não permitido".to_string(),
            ),
            Self::ServiceUnavailable(error) => {
                tracing::warn!(error = ?error, "banco temporariamente ocupado");
                (
                    StatusCode::SERVICE_UNAVAILABLE,
                    ErrorCode::ServiceUnavailable,
                    "banco temporariamente ocupado; tente novamente".to_string(),
                )
            }
            Self::Internal(error) => {
                tracing::error!(error = ?error, "erro interno ao atender requisição");
                (
                    StatusCode::INTERNAL_SERVER_ERROR,
                    ErrorCode::InternalError,
                    "erro interno do servidor".to_string(),
                )
            }
            Self::InvalidJson { status, message } => (status, ErrorCode::InvalidJson, message),
            Self::InvalidPath { status, message } => (status, ErrorCode::InvalidPath, message),
            Self::Conflict(message) => (StatusCode::CONFLICT, ErrorCode::Conflict, message),
            Self::Unauthorized(message) => {
                (StatusCode::UNAUTHORIZED, ErrorCode::Unauthorized, message)
            }
        };

        (status, Json(ErrorResponse { code, message })).into_response()
    }
}
`}</Code>
              <p>Concentre aqui o par status e JSON. Quando houver causa técnica, registre-a para diagnóstico e devolva ao cliente um código e uma mensagem estáveis.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/error/rejections.rs</code>}>
              <Code language="rust" path="src/infra/http/error/rejections.rs" checkpoint>{`use crate::infra::http::error::ApiError;
use axum::extract::rejection::{JsonRejection, PathRejection};

impl From<JsonRejection> for ApiError {
    fn from(error: JsonRejection) -> Self {
        if is_body_timeout(&error) {
            return Self::RequestTimeout;
        }

        Self::InvalidJson {
            status: error.status(),
            message: error.body_text(),
        }
    }
}

impl From<PathRejection> for ApiError {
    fn from(error: PathRejection) -> Self {
        Self::InvalidPath {
            status: error.status(),
            message: error.body_text(),
        }
    }
}

// O extractor JSON pode encapsular o timeout em outras camadas de erro.
fn is_body_timeout(error: &(dyn std::error::Error + 'static)) -> bool {
    let mut cause = Some(error);
    while let Some(source) = cause {
        if source.is::<tower_http::timeout::TimeoutError>() {
            return true;
        }
        cause = source.source();
    }
    false
}
`}</Code>
              <p>O extrator do Axum informa status e mensagem de uma entrada que falhou. Antes de converter uma rejeição JSON, percorra as causas em busca do timeout de leitura para produzir o status adequado.</p>
            </Subchapter>
            <Glossary terms={["http", "json", "into_response", "error_source"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>O host identifica o destino da requisição. A origem indica de qual página parte uma chamada do navegador. Valide cada valor antes de usá-lo para configurar as políticas do servidor.</p>
            <Subchapter title={<code>src/infra/http/hosts/authority.rs</code>}>
              <Code language="rust" path="src/infra/http/hosts/authority.rs" checkpoint>{`use std::str::FromStr;

use axum::http::uri::Authority;
use thiserror::Error;
use url::Host;

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Hostname(pub Host<String>);

#[derive(Debug, Error)]
#[error("host inválido")]
pub struct InvalidHost;

impl FromStr for Hostname {
    type Err = InvalidHost;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        let authority = value.parse::<Authority>().map_err(|_| InvalidHost)?;
        if authority.host() != value || value.contains(['*', '%', ',']) {
            return Err(InvalidHost);
        }

        let mut host = Host::parse(value).map_err(|_| InvalidHost)?;
        if let Host::Domain(domain) = &mut host {
            // Um ponto final representa o mesmo nome DNS absoluto.
            if domain.ends_with('.') {
                domain.pop();
            }
            if domain.is_empty() || domain.ends_with('.') {
                return Err(InvalidHost);
            }
        }
        Ok(Self(host))
    }
}

pub struct RequestAuthority {
    pub hostname: Hostname,
    port: Option<u16>,
}

impl FromStr for RequestAuthority {
    type Err = InvalidHost;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        let authority = value.parse::<Authority>().map_err(|_| InvalidHost)?;
        let hostname = authority.host().parse()?;
        // Authority aceita userinfo e não garante que uma porta informada seja válida.
        let suffix = value.strip_prefix(authority.host()).ok_or(InvalidHost)?;
        let port = if suffix.is_empty() {
            None
        } else {
            let port = suffix.strip_prefix(':').ok_or(InvalidHost)?;
            if port.is_empty() || !port.bytes().all(|byte| byte.is_ascii_digit()) {
                return Err(InvalidHost);
            }
            Some(port.parse().map_err(|_| InvalidHost)?)
        };
        Ok(Self { hostname, port })
    }
}

impl RequestAuthority {
    pub fn matches(&self, other: &Self, scheme: Option<&str>) -> bool {
        let default_port = match scheme {
            Some("http") => Some(80),
            Some("https") => Some(443),
            _ => None,
        };
        self.hostname == other.hostname && self.port.or(default_port) == other.port.or(default_port)
    }
}
`}</Code>
              <p>Interprete a autoridade como nome ou endereço e normalize o valor. O tipo distingue a autoridade da requisição, que pode incluir porta, dos hosts que a configuração compara.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/hosts/config.rs</code>}>
              <Code language="rust" path="src/infra/http/hosts/config.rs" checkpoint>{`use std::{
    net::{Ipv4Addr, Ipv6Addr},
    str::FromStr,
    sync::Arc,
};

use thiserror::Error;
use url::Host;

use crate::infra::http::hosts::authority::Hostname;

#[derive(Clone, Debug)]
pub struct HostsConfig {
    pub(super) hosts: Arc<[Hostname]>,
}

#[derive(Debug, Error)]
pub enum HostsConfigError {
    #[error("API_ALLOWED_HOSTS deve conter pelo menos um host")]
    EmptyHosts,

    #[error(
        "host inválido em API_ALLOWED_HOSTS: {0}; use nomes sem esquema, porta, caminho ou curingas"
    )]
    InvalidHost(String),
}

impl Default for HostsConfig {
    fn default() -> Self {
        Self {
            hosts: vec![
                Hostname(Host::Domain("localhost".to_string())),
                Hostname(Host::Ipv4(Ipv4Addr::LOCALHOST)),
                Hostname(Host::Ipv6(Ipv6Addr::LOCALHOST)),
            ]
            .into(),
        }
    }
}

impl FromStr for HostsConfig {
    type Err = HostsConfigError;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        if value.trim().is_empty() {
            return Err(HostsConfigError::EmptyHosts);
        }

        let hosts = value
            .split(',')
            .map(|host| {
                let host = host.trim();
                host.parse()
                    .map_err(|_| HostsConfigError::InvalidHost(host.to_string()))
            })
            .collect::<Result<Vec<_>, _>>()?;

        Ok(Self {
            hosts: hosts.into(),
        })
    }
}
`}</Code>
              <p>Este arquivo reúne os tipos e a lógica usados pelos próximos blocos do capítulo. Observe os dados que entram e o resultado que os módulos ao redor podem usar.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/hosts/validation.rs</code>}>
              <Code language="rust" path="src/infra/http/hosts/validation.rs" checkpoint>{`use axum::{
    extract::{Request, State},
    http::{HeaderMap, Uri, Version, header::HOST},
    middleware::Next,
    response::Response,
};

use crate::infra::http::{
    error::ApiError,
    hosts::{HostsConfig, authority::RequestAuthority},
};

pub async fn validate(
    State(config): State<HostsConfig>,
    request: Request,
    next: Next,
) -> Result<Response, ApiError> {
    let authority = request_authority(&request)?;
    if !config.hosts.contains(&authority.hostname) {
        return Err(ApiError::HostNotAllowed);
    }

    Ok(next.run(request).await)
}

fn request_authority(request: &Request) -> Result<RequestAuthority, ApiError> {
    let host = host_header(request.headers())?;
    let uri = uri_authority(request.uri())?;
    resolve_authority(host, uri, request.version(), request.uri().scheme_str())
}

fn host_header(headers: &HeaderMap) -> Result<Option<RequestAuthority>, ApiError> {
    let mut values = headers.get_all(HOST).iter();
    let Some(value) = values.next() else {
        return Ok(None);
    };
    if values.next().is_some() {
        return Err(ApiError::InvalidHost);
    }
    let value = value.to_str().map_err(|_| ApiError::InvalidHost)?;
    Ok(Some(parse_authority(value)?))
}

fn uri_authority(uri: &Uri) -> Result<Option<RequestAuthority>, ApiError> {
    let Some(authority) = uri.authority() else {
        return Ok(None);
    };
    Ok(Some(parse_authority(authority.as_str())?))
}

fn parse_authority(value: &str) -> Result<RequestAuthority, ApiError> {
    value.parse().map_err(|_| ApiError::InvalidHost)
}

fn resolve_authority(
    host: Option<RequestAuthority>,
    uri: Option<RequestAuthority>,
    version: Version,
    scheme: Option<&str>,
) -> Result<RequestAuthority, ApiError> {
    match (host, uri) {
        (Some(host), Some(uri)) if host.matches(&uri, scheme) => Ok(uri),
        (Some(_), Some(_)) => Err(ApiError::InvalidHost),
        (Some(host), None) => Ok(host),
        // HTTP/2 e HTTP/3 transportam :authority na URI, sem exigir Host.
        (None, Some(uri)) if matches!(version, Version::HTTP_2 | Version::HTTP_3) => Ok(uri),
        _ => Err(ApiError::InvalidHost),
    }
}
`}</Code>
              <p>Compare o destino usado na requisição com a lista de hosts permitidos. O código também evita aceitar uma autoridade ambígua quando mais de uma fonte descreve hosts conflitantes.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/cors/config.rs</code>}>
              <Code language="rust" path="src/infra/http/cors/config.rs" checkpoint>{`use std::str::FromStr;

use axum::http::{
    HeaderValue, Method,
    header::{AUTHORIZATION, CONTENT_TYPE},
};
use thiserror::Error;
use tower_http::cors::CorsLayer;
use url::Url;

#[derive(Debug)]
pub struct CorsConfig {
    pub(super) origins: Vec<HeaderValue>,
}

#[derive(Debug, Error)]
pub enum CorsConfigError {
    #[error("CORS_ALLOWED_ORIGINS deve conter pelo menos uma origem")]
    EmptyOrigins,

    #[error("origem CORS inválida: {0}; use http(s)://host[:porta], sem caminho ou barra final")]
    InvalidOrigin(String),
}

impl CorsConfig {
    pub fn into_layer(self) -> CorsLayer {
        CorsLayer::new()
            .allow_origin(self.origins)
            .allow_methods([Method::GET, Method::POST, Method::PUT, Method::DELETE])
            .allow_headers([CONTENT_TYPE, AUTHORIZATION])
    }
}

impl Default for CorsConfig {
    fn default() -> Self {
        Self {
            origins: vec![
                HeaderValue::from_static("http://localhost:5173"),
                HeaderValue::from_static("http://127.0.0.1:5173"),
            ],
        }
    }
}

impl FromStr for CorsConfig {
    type Err = CorsConfigError;

    fn from_str(value: &str) -> Result<Self, Self::Err> {
        if value.trim().is_empty() {
            return Err(CorsConfigError::EmptyOrigins);
        }

        let origins = value
            .split(',')
            .map(|origin| parse_origin(origin.trim()))
            .collect::<Result<Vec<_>, _>>()?;

        Ok(Self { origins })
    }
}

fn parse_origin(value: &str) -> Result<HeaderValue, CorsConfigError> {
    let invalid = || CorsConfigError::InvalidOrigin(value.to_string());
    let (_, authority) = value.split_once("://").ok_or_else(invalid)?;

    // Verifica a forma original antes de o parser normalizar caminhos e caracteres.
    if authority.contains(['/', '\\\\', '?', '#', '@'])
        || authority.ends_with(':')
        || value
            .chars()
            .any(|character| character.is_whitespace() || character.is_control())
    {
        return Err(invalid());
    }

    let url = Url::parse(value).map_err(|_| invalid())?;
    if !matches!(url.scheme(), "http" | "https") || !url.has_host() {
        return Err(invalid());
    }

    HeaderValue::from_str(&url.origin().ascii_serialization()).map_err(|_| invalid())
}
`}</Code>
              <p>Converta a lista de origens em valores reconhecidos pelo navegador e construa a camada CORS. A comparação inclui esquema e porta, por isso localhost em duas portas representa duas origens.</p>
            </Subchapter>
            <Glossary terms={["cors", "http", "middleware"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Antes de usar as políticas na configuração, verifique quais entradas elas aceitam e o que uma resposta de erro revela ao cliente.</p>
            <Subchapter title={<code>src/infra/http/error/mod.rs</code>}>
              <Code language="rust" path="src/infra/http/error/mod.rs" checkpoint>{`mod api_error;
mod rejections;
mod response;

pub use crate::infra::http::error::api_error::ApiError;
pub use crate::infra::http::error::response::ErrorResponse;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Acrescente o módulo de testes à versão existente de <code>error/mod.rs</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/hosts/mod.rs</code>}>
              <Code language="rust" path="src/infra/http/hosts/mod.rs" checkpoint>{`mod authority;
mod config;
mod validation;

pub use crate::infra::http::hosts::config::{HostsConfig, HostsConfigError};
pub use crate::infra::http::hosts::validation::validate;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Acrescente o módulo de testes à versão existente de <code>hosts/mod.rs</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/cors/mod.rs</code>}>
              <Code language="rust" path="src/infra/http/cors/mod.rs" checkpoint>{`mod config;

pub use crate::infra::http::cors::config::{CorsConfig, CorsConfigError};

#[cfg(test)]
mod tests;
`}</Code>
              <p>Acrescente o módulo de testes à versão existente de <code>cors/mod.rs</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/error/tests.rs</code>}>
              <Code language="rust" path="src/infra/http/error/tests.rs" checkpoint>{`use crate::infra::http::error::*;
use axum::{body::to_bytes, http::StatusCode, response::IntoResponse};
#[tokio::test]
async fn internal_error_does_not_expose_its_cause_in_response() {
    let cause = std::io::Error::other("detalhe interno do banco");
    let response = ApiError::Internal(Box::new(cause)).into_response();

    assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);
    let body = to_bytes(response.into_body(), 1024)
        .await
        .expect("o corpo da resposta de erro deveria ser legível");
    assert_eq!(
        body.as_ref(),
        br#"{"code":"internal_error","message":"erro interno do servidor"}"#
    );
}
`}</Code>
              <p>O teste <code>internal_error_does_not_expose_its_cause_in_response</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/hosts/tests.rs</code>}>
              <Code language="rust" path="src/infra/http/hosts/tests.rs" checkpoint>{`use crate::infra::http::hosts::{HostsConfig, HostsConfigError, authority::Hostname};

#[test]
fn defaults_allow_only_local_hosts() {
    let config = HostsConfig::default();
    let expected = ["localhost", "127.0.0.1", "[::1]"]
        .map(|host| host.parse::<Hostname>().expect("o host deveria ser válido"));
    assert_eq!(config.hosts.as_ref(), &expected);
}

#[test]
fn parses_explicit_hosts_and_normalizes_names_and_addresses() {
    let config = " TODO.EXAMPLE., [0:0:0:0:0:0:0:1], 127.0.0.1 "
        .parse::<HostsConfig>()
        .expect("a configuração deveria ser válida");
    let expected = ["todo.example", "[::1]", "127.0.0.1"]
        .map(|host| host.parse::<Hostname>().expect("o host deveria ser válido"));
    assert_eq!(config.hosts.as_ref(), &expected);
}

#[test]
fn rejects_empty_configuration_and_invalid_hosts() {
    for value in ["", "   "] {
        assert!(matches!(
            value.parse::<HostsConfig>(),
            Err(HostsConfigError::EmptyHosts)
        ));
    }
    for value in [
        "*",
        "*.example.com",
        "http://localhost",
        "localhost/path",
        "localhost?query",
        "localhost#fragment",
        "user@localhost",
        "localhost:8000",
        "[::1]:8000",
        "::1",
        "[invalid]",
        "localhost:",
        "localhost,,todo.example",
        "localhost,",
        "%6cocalhost",
        "local host",
        ".",
        "localhost..",
    ] {
        assert!(
            value.parse::<HostsConfig>().is_err(),
            "configuração aceita: {value}"
        );
    }
}
`}</Code>
              <p>Este arquivo verifica 3 cenários, entre eles <code>defaults_allow_only_local_hosts</code>, <code>parses_explicit_hosts_and_normalizes_names_and_addresses</code>, <code>rejects_empty_configuration_and_invalid_hosts</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/cors/tests.rs</code>}>
              <Code language="rust" path="src/infra/http/cors/tests.rs" checkpoint>{`use crate::infra::http::cors::*;

#[test]
fn parses_explicit_origins_separated_by_commas() {
    let config: CorsConfig = " https://todo.example.com, http://localhost:3000 "
        .parse()
        .expect("as origens deveriam ser válidas");

    assert_eq!(
        config.origins,
        ["https://todo.example.com", "http://localhost:3000"]
    );
}

#[test]
fn rejects_empty_configuration() {
    assert!(matches!(
        " ".parse::<CorsConfig>(),
        Err(CorsConfigError::EmptyOrigins)
    ));
}

#[test]
fn rejects_invalid_origins_before_building_layer() {
    for origin in [
        "*",
        "null",
        "localhost:5173",
        "ftp://localhost",
        "http://:5173",
        "http://localhost:abc",
        "http://localhost:99999",
        "http://localhost:",
        "http:///localhost",
        "http://local host:5173",
        "http://local\\thost:5173",
        "http://localhost:5173\\\\tasks",
        "http://localhost:5173/",
        "http://localhost:5173/tasks",
        "http://localhost:5173/tasks/..",
        "http://localhost:5173?",
        "http://localhost:5173#",
        "http://localhost:5173?query=1",
        "http://localhost:5173#fragment",
        "http://user:password@localhost:5173",
        "http://@localhost:5173",
        "http://localhost:5173,",
        "http://localhost:5173\\nX-Header: invalid",
    ] {
        assert!(origin.parse::<CorsConfig>().is_err(), "{origin:?}");
    }
}

#[test]
fn normalizes_origins_to_browser_representation() {
    for (input, expected) in [
        ("http://LOCALHOST:80", "http://localhost"),
        ("HTTPS://TODO.EXAMPLE.COM:443", "https://todo.example.com"),
        ("http://localhost:5173", "http://localhost:5173"),
        ("http://[::1]:80", "http://[::1]"),
        ("http://[::1]:5173", "http://[::1]:5173"),
    ] {
        let config: CorsConfig = input.parse().expect("a origem deveria ser válida");
        assert_eq!(config.origins, [expected], "{input}");
    }
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>parses_explicit_origins_separated_by_commas</code>, <code>rejects_empty_configuration</code>, <code>rejects_invalid_origins_before_building_layer</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Glossary terms={["tests", "http_tests", "cors"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Com a infraestrutura HTTP pronta, passe para a leitura das variáveis do processo.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <Code language="bash">{`mkdir -p src/config
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/config</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod config;
mod features;
mod infra;
mod shared;

fn main() {
    println!("Hello, world!");
}
`}</Code>
              <p>Substitua <code>main.rs</code> pela versão cumulativa para registrar <code>config</code>. O binário ainda usa a mensagem inicial.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/mod.rs</code>}>
              <Code language="rust" path="src/config/mod.rs">{`//! Ponto de entrada da configuração, carregada antes do runtime.
mod app_config;
mod environment;
mod error;

pub mod database;
pub mod dotenv;
pub mod http;
pub mod logging;
pub mod server;

pub use crate::config::app_config::AppConfig;
pub use crate::config::error::ConfigError;
`}</Code>
              <p>Declare os tipos de configuração antes de preencher os arquivos.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>As políticas HTTP já têm seus tipos e testes. Agora leia e valide as entradas do processo antes de entregar essas configurações à aplicação.</p>
            <Subchapter title={<code>src/config/error.rs</code>}>
              <Code language="rust" path="src/config/error.rs" checkpoint>{`use crate::infra::http::{cors::CorsConfigError, hosts::HostsConfigError};
use std::net::AddrParseError;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum ConfigError {
    #[error("API_BIND_ADDRESS deve conter um endereço IP com porta, como 127.0.0.1:8000")]
    InvalidBindAddress(#[source] AddrParseError),
    #[error("DATABASE_PATH não pode ser vazio")]
    EmptyDatabasePath,
    #[error("não foi possível configurar CORS_ALLOWED_ORIGINS")]
    Cors(#[from] CorsConfigError),
    #[error("não foi possível configurar API_ALLOWED_HOSTS")]
    Hosts(#[from] HostsConfigError),
    #[error("não foi possível configurar RUST_LOG")]
    Logging(#[source] tracing_subscriber::filter::ParseError),
    #[error("a variável {0} deve conter texto Unicode válido")]
    NonUnicodeEnvironment(&'static str),
    #[error("JWT_SECRET deve ser definida")]
    MissingJwtSecret,
    #[error("JWT_SECRET deve ter 64 caracteres hexadecimais")]
    InvalidJwtSecret,
}
`}</Code>
              <p>Cada problema de configuração tem um resultado nomeado. A cadeia de erros preserva contexto para diagnosticar a entrada inválida no terminal.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/dotenv.rs</code>}>
              <Code language="rust" path="src/config/dotenv.rs" checkpoint>{`use std::{collections::HashMap, fs, io};

pub fn read() -> io::Result<HashMap<String, String>> {
    let content = match fs::read(".env") {
        Ok(content) => content,
        Err(error) if error.kind() == io::ErrorKind::NotFound => return Ok(HashMap::new()),
        Err(error) => return Err(error),
    };

    if content.contains(&0) {
        return Err(io::Error::new(
            io::ErrorKind::InvalidData,
            "o arquivo contém um byte nulo",
        ));
    }

    let mut values = HashMap::new();
    for entry in dotenvy::from_read_iter(content.as_slice()) {
        let (key, value) = entry.map_err(redact_error)?;
        values.entry(key).or_insert(value);
    }
    Ok(values)
}

fn redact_error(error: dotenvy::Error) -> io::Error {
    match error {
        dotenvy::Error::Io(error) => error,
        dotenvy::Error::LineParse(_, index) => io::Error::new(
            io::ErrorKind::InvalidData,
            format!("sintaxe inválida no índice {index} da entrada"),
        ),
        _ => io::Error::new(io::ErrorKind::InvalidData, "conteúdo inválido"),
    }
}
`}</Code>
              <p>O arquivo é lido antes de montar as threads do Tokio. O parser devolve um mapa de valores. A leitura do ambiente tem prioridade no próximo arquivo. Erros de sintaxe e leitura saem com contexto em vez de expor o conteúdo.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/environment.rs</code>}>
              <Code language="rust" path="src/config/environment.rs" checkpoint>{`use crate::config::ConfigError;
use std::{collections::HashMap, env};

#[derive(Default)]
pub struct Environment {
    pub bind_address: Option<String>,
    pub database_path: Option<String>,
    pub cors_origins: Option<String>,
    pub allowed_hosts: Option<String>,
    pub log_filter: Option<String>,
    pub jwt_secret: Option<String>,
}

impl Environment {
    pub fn read(mut dotenv: HashMap<String, String>) -> Result<Self, ConfigError> {
        Ok(Self {
            bind_address: optional(&mut dotenv, "API_BIND_ADDRESS")?,
            database_path: optional(&mut dotenv, "DATABASE_PATH")?,
            cors_origins: optional(&mut dotenv, "CORS_ALLOWED_ORIGINS")?,
            allowed_hosts: optional(&mut dotenv, "API_ALLOWED_HOSTS")?,
            log_filter: optional(&mut dotenv, "RUST_LOG")?,
            jwt_secret: optional(&mut dotenv, "JWT_SECRET")?,
        })
    }
}

fn optional(
    dotenv: &mut HashMap<String, String>,
    variable: &'static str,
) -> Result<Option<String>, ConfigError> {
    match env::var(variable) {
        Ok(value) => Ok(Some(value)),
        Err(env::VarError::NotPresent) => Ok(dotenv.remove(variable)),
        Err(env::VarError::NotUnicode(_)) => Err(ConfigError::NonUnicodeEnvironment(variable)),
    }
}
`}</Code>
              <p>Environment reúne as entradas opcionais do processo. AppConfig pode receber a mesma estrutura em um teste, o que evita alterar variáveis globais só para provar a validação.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/server.rs</code>}>
              <Code language="rust" path="src/config/server.rs" checkpoint>{`use crate::config::ConfigError;
use std::{net::SocketAddr, time::Duration};
pub const MAX_CONNECTIONS: usize = 64;
pub const HEADER_READ_TIMEOUT: Duration = Duration::from_secs(10);
pub const SHUTDOWN_TIMEOUT: Duration = Duration::from_secs(15);

#[derive(Debug)]
pub struct ServerConfig {
    pub bind_address: SocketAddr,
}

impl ServerConfig {
    pub(super) fn from_value(value: Option<String>) -> Result<Self, ConfigError> {
        let bind_address = value
            .as_deref()
            .unwrap_or("127.0.0.1:8000")
            .parse()
            .map_err(ConfigError::InvalidBindAddress)?;
        Ok(Self { bind_address })
    }
}
`}</Code>
              <p>O endereço vira SocketAddr, que reúne IP e porta. Os demais limites cuidam de conexões simultâneas, leitura do header e encerramento.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/database.rs</code>}>
              <Code language="rust" path="src/config/database.rs" checkpoint>{`use crate::config::ConfigError;
use std::time::Duration;

pub const BUSY_TIMEOUT: Duration = Duration::from_secs(2);
pub const POOL_SIZE: u32 = 5;
pub const POOL_WAIT_TIMEOUT: Duration = Duration::from_secs(2);

#[derive(Debug)]
pub struct DatabaseConfig {
    pub path: String,
}

impl DatabaseConfig {
    pub(super) fn from_value(value: Option<String>) -> Result<Self, ConfigError> {
        let path = value.unwrap_or_else(|| "todo.db".to_string());
        if path.trim().is_empty() {
            return Err(ConfigError::EmptyDatabasePath);
        }
        Ok(Self { path })
    }
}
`}</Code>
              <p>A configuração valida o caminho e escolhe todo.db por padrão. As constantes separam o tempo para conseguir vaga, abrir conexão e esperar por escrita concorrente.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/logging.rs</code>}>
              <Code language="rust" path="src/config/logging.rs" checkpoint>{`use crate::config::ConfigError;
use tracing::level_filters::LevelFilter;
use tracing_subscriber::EnvFilter;

#[derive(Debug)]
pub struct LoggingConfig {
    pub filter: EnvFilter,
}

impl LoggingConfig {
    pub(super) fn from_value(value: Option<String>) -> Result<Self, ConfigError> {
        let filter = EnvFilter::builder()
            .with_default_directive(LevelFilter::INFO.into())
            .parse(value.unwrap_or_default())
            .map_err(ConfigError::Logging)?;
        Ok(Self { filter })
    }
}
`}</Code>
              <p>EnvFilter converte RUST_LOG em um filtro de nível e rejeita uma expressão inválida. Sem entrada, a API usa info.</p>
            </Subchapter>
            <Glossary terms={["environment_variables", "thiserror", "error_source", "result"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Com as políticas de host e CORS prontas, monte o valor que chegará ao router. Valide o formato do segredo e oculte seu conteúdo em Debug.</p>
            <Subchapter title={<code>src/config/http.rs</code>}>
              <Code language="rust" path="src/config/http.rs" checkpoint>{`use std::time::Duration;

use crate::{
    config::ConfigError,
    infra::http::{cors::CorsConfig, hosts::HostsConfig},
};

pub const MAX_REQUESTS: usize = 32;
pub const BODY_SIZE_LIMIT: usize = 64 * 1024;
pub const BODY_TIMEOUT: Duration = Duration::from_secs(10);

#[derive(Debug)]
pub struct HttpConfig {
    pub cors: CorsConfig,
    pub hosts: HostsConfig,
    pub jwt_secret: JwtSecret,
}

impl HttpConfig {
    pub(super) fn from_values(
        origins: Option<String>,
        hosts: Option<String>,
        jwt_secret: Option<String>,
    ) -> Result<Self, ConfigError> {
        let cors = match origins {
            Some(value) => value.parse()?,
            None => CorsConfig::default(),
        };

        let hosts = match hosts {
            Some(value) => value.parse()?,
            None => HostsConfig::default(),
        };

        let jwt_secret = JwtSecret::from_value(jwt_secret)?;

        Ok(Self {
            cors,
            hosts,
            jwt_secret,
        })
    }
}

pub struct JwtSecret(String);

impl JwtSecret {
    fn from_value(value: Option<String>) -> Result<Self, ConfigError> {
        let value = value.ok_or(ConfigError::MissingJwtSecret)?;

        if value.len() != 64 || !value.bytes().all(|byte| byte.is_ascii_hexdigit()) {
            return Err(ConfigError::InvalidJwtSecret);
        }

        Ok(Self(value))
    }

    pub fn as_bytes(&self) -> &[u8] {
        self.0.as_bytes()
    }
}

impl std::fmt::Debug for JwtSecret {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        formatter.write_str("JwtSecret([oculto])")
    }
}

#[cfg(test)]
pub const TEST_JWT_SECRET: &str =
    "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f";

#[cfg(test)]
impl Default for HttpConfig {
    fn default() -> Self {
        Self::from_values(None, None, Some(TEST_JWT_SECRET.to_string()))
            .expect("a configuração de teste deveria ser válida")
    }
}
`}</Code>
              <p>HttpConfig combina origens, hosts e a chave JWT. JwtSecret verifica os 64 dígitos hexadecimais e devolve um Debug oculto. As constantes delimitam concorrência, tamanho e prazo de corpo.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/app_config.rs</code>}>
              <Code language="rust" path="src/config/app_config.rs" checkpoint>{`use std::collections::HashMap;

use crate::config::{
    ConfigError, database::DatabaseConfig, environment::Environment, http::HttpConfig,
    logging::LoggingConfig, server::ServerConfig,
};

#[derive(Debug)]
pub struct AppConfig {
    pub server: ServerConfig,
    pub database: DatabaseConfig,
    pub http: HttpConfig,
    pub logging: LoggingConfig,
}

impl AppConfig {
    pub fn from_env(dotenv: HashMap<String, String>) -> Result<Self, ConfigError> {
        Self::from_values(Environment::read(dotenv)?)
    }

    pub(super) fn from_values(values: Environment) -> Result<Self, ConfigError> {
        Ok(Self {
            server: ServerConfig::from_value(values.bind_address)?,
            database: DatabaseConfig::from_value(values.database_path)?,
            http: HttpConfig::from_values(
                values.cors_origins,
                values.allowed_hosts,
                values.jwt_secret,
            )?,
            logging: LoggingConfig::from_value(values.log_filter)?,
        })
    }
}
`}</Code>
              <p>from_env lê as entradas e from_values transforma cada grupo de valores. O operador ? interrompe a montagem assim que uma regra falha, antes de abrir porta ou banco.</p>
            </Subchapter>
            <Subchapter title={<code>.gitignore</code>}>
              <Code language="text" path=".gitignore" checkpoint>{`/target
/.env
/todo.db
/todo.db-journal
/todo.db-shm
/todo.db-wal
`}</Code>
              <p>O Git deixa de acompanhar a configuração local, o binário compilado e os arquivos do banco padrão. Se usar outro nome de banco, trate esse arquivo como local também.</p>
            </Subchapter>
            <Subchapter title={<code>.env.example</code>}>
              <Code language="text" path=".env.example" checkpoint>{`API_BIND_ADDRESS=127.0.0.1:8000
# Nomes da API sem esquema ou porta; a configuração substitui os hosts padrão.
API_ALLOWED_HOSTS=localhost,127.0.0.1,[::1]
DATABASE_PATH=todo.db
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
RUST_LOG=info
# Configure JWT_SECRET com 64 dígitos hexadecimais aleatórios.
# Gere com: openssl rand -hex 32
# JWT_SECRET=
`}</Code>
              <p>Copie para .env quando chegar à aula que inicia o servidor. O arquivo versionável descreve os padrões e deixa a chave em branco para ser preenchida localmente.</p>
            </Subchapter>
            <Glossary terms={["environment_variables", "debug", "jwt"]} />
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>Compare os valores padrão com configurações válidas e inválidas. Na aula do servidor você também vai testar se os valores ficam visíveis no comportamento do router.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <Code language="bash">{`mkdir -p src/config/tests
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/config/tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/mod.rs</code>}>
              <Code language="rust" path="src/config/mod.rs" checkpoint>{`//! Ponto de entrada da configuração, carregada antes do runtime.
mod app_config;
mod environment;
mod error;

pub mod database;
pub mod dotenv;
pub mod http;
pub mod logging;
pub mod server;

pub use crate::config::app_config::AppConfig;
pub use crate::config::error::ConfigError;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Substitua <code>config/mod.rs</code> pela versão que registra <code>tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/tests/mod.rs</code>}>
              <Code language="rust" path="src/config/tests/mod.rs" checkpoint>{`mod values;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>values</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/tests/values.rs</code>}>
              <Code language="rust" path="src/config/tests/values.rs" checkpoint>{`use crate::config::{AppConfig, ConfigError, environment::Environment, http::TEST_JWT_SECRET};
use std::net::SocketAddr;

fn config_from(
    bind_address: Option<String>,
    database_path: Option<String>,
) -> Result<AppConfig, ConfigError> {
    AppConfig::from_values(Environment {
        bind_address,
        database_path,
        jwt_secret: Some(TEST_JWT_SECRET.to_string()),
        ..Environment::default()
    })
}

#[test]
fn uses_defaults_when_variables_are_absent() {
    let config = config_from(None, None).expect("os padrões deveriam ser válidos");

    assert_eq!(
        config.server.bind_address,
        SocketAddr::from(([127, 0, 0, 1], 8000))
    );
    assert_eq!(config.database.path, "todo.db");
}

#[test]
fn accepts_custom_address_and_database_path() {
    let config = config_from(Some("127.0.0.1:8001".into()), Some("dados/teste.db".into()))
        .expect("a configuração deveria ser válida");

    assert_eq!(config.server.bind_address.port(), 8001);
    assert_eq!(config.database.path, "dados/teste.db");
}

#[test]
fn overriding_one_value_keeps_the_other_default() {
    let config =
        config_from(Some("[::1]:8001".into()), None).expect("o endereço IPv6 deveria ser válido");
    assert!(config.server.bind_address.is_ipv6());
    assert_eq!(config.database.path, "todo.db");

    let config =
        config_from(None, Some(":memory:".into())).expect("o banco em memória deveria ser aceito");
    assert_eq!(config.server.bind_address.port(), 8000);
    assert_eq!(config.database.path, ":memory:");
}

#[test]
fn rejects_invalid_addresses_instead_of_using_default() {
    for address in [
        "",
        " ",
        "localhost:8000",
        "127.0.0.1",
        "127.0.0.1:99999",
        "invalid",
    ] {
        assert!(
            matches!(
                config_from(Some(address.into()), None),
                Err(ConfigError::InvalidBindAddress(_))
            ),
            "{address:?}"
        );
    }
}

#[test]
fn rejects_empty_database_path_instead_of_using_default() {
    for path in ["", " ", "\\t\\n"] {
        assert!(matches!(
            config_from(None, Some(path.into())),
            Err(ConfigError::EmptyDatabasePath)
        ));
    }
}

#[test]
fn rejects_missing_or_malformed_jwt_secret() {
    assert!(matches!(
        AppConfig::from_values(Environment::default()),
        Err(ConfigError::MissingJwtSecret)
    ));

    for value in ["short".to_string(), "z".repeat(64)] {
        assert!(matches!(
            AppConfig::from_values(Environment {
                jwt_secret: Some(value),
                ..Environment::default()
            }),
            Err(ConfigError::InvalidJwtSecret)
        ));
    }
}
`}</Code>
              <p>Este arquivo verifica 6 cenários, entre eles <code>uses_defaults_when_variables_are_absent</code>, <code>accepts_custom_address_and_database_path</code>, <code>overriding_one_value_keeps_the_other_default</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Glossary terms={["tests", "result", "environment_variables"]} />
          </Chapter>
          <Chapter {...chapters[10]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 89 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[11]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`authentication-and-configuration/
├── .env.example
├── .gitignore
└── Cargo.toml
src/
└── main.rs
src/config/
├── app_config.rs
├── database.rs
├── dotenv.rs
├── environment.rs
├── error.rs
├── http.rs
├── logging.rs
├── mod.rs
└── server.rs
src/config/tests/
├── mod.rs
└── values.rs
src/infra/
└── mod.rs
src/infra/http/
└── mod.rs
src/infra/http/cors/
├── config.rs
├── mod.rs
└── tests.rs
src/infra/http/error/
├── api_error.rs
├── mod.rs
├── rejections.rs
├── response.rs
└── tests.rs
src/infra/http/hosts/
├── authority.rs
├── config.rs
├── mod.rs
├── tests.rs
└── validation.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[12]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
