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
  "Compartilhar extratores e respostas de erro",
  "Configurar logs, limites de carga e encerramento"
]

const chapters = [
  { id: "declare-as-dependencias-desta-etapa", title: "1. Declare as dependências desta etapa" },
  { id: "declare-os-modulos", title: "2. Declare os módulos dos extratores" },
  { id: "adapte-os-dados-da-requisicao", title: "3. Adapte os dados da requisição" },
  { id: "controle-trabalho-e-acompanhe-requisicoes", title: "4. Controle trabalho e acompanhe requisições" },
  { id: "crie-os-caminhos-desta-etapa", title: "5. Prepare o módulo do servidor HTTP" },
  { id: "declare-os-modulos-do-servidor", title: "6. Implemente e teste o limite de conexões" },
  { id: "controle-as-conexoes-do-servidor", title: "7. Ligue o controle de conexões ao servidor" },
  { id: "teste-limites-e-encerramento", title: "8. Teste o prazo de encerramento" },
  { id: "confira-a-etapa-antes-de-continuar", title: "9. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "10. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "11. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("http-foundation")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Já temos a regra de sessão. Agora precisamos receber pedidos reais, ler os campos e enviar erros consistentes antes que cada feature escreva seus handlers.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Da requisição à resposta, com limites</p>
            <ol class="grid gap-1">
              <li>Traduza entradas inválidas no limite do HTTP.</li>
              <li>Limite requisições e registre o padrão da rota.</li>
              <li>Controle as conexões TCP e o encerramento do servidor.</li>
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
uuid = { version = "1.29.2", features = ["v4"] }

[dev-dependencies]
tempfile = "3.27.0"
tokio = { version = "1.54.1", features = ["test-util"] }
`}</Code>
            </Subchapter>
            <ul>
              <li><code>axum-server</code> liga o listener ao router e expõe <code>Handle</code>, usado para iniciar o encerramento.</li>
              <li>Em <code>tokio</code>, <code>net</code> habilita <code>TcpListener</code> e <code>signal</code> disponibiliza os sinais de encerramento. Nos testes, <code>test-util</code> permite pausar e avançar o relógio.</li>
              <li><code>tower</code> usa <code>util</code> para disponibilizar <code>ServiceExt::oneshot</code>. Assim os testes podem chamar o router diretamente, sem abrir uma porta.</li>
              <li>Em <code>tower-http</code>, <code>trace</code> disponibiliza o middleware de registro de requisições. As features <code>cors</code> e <code>timeout</code> continuam habilitadas.</li>
            </ul>
            <Glossary terms={["cargo", "cargo_features"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Prepare os módulos HTTP que vão adaptar as entradas das próximas rotas.</p>
            <Subchapter title={<code>src/infra/http/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>cors</code>, <code>error</code>, <code>fallback</code>, <code>hosts</code>, <code>json</code>, <code>pagination</code>, <code>path</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/http/mod.rs">{`pub mod authentication;
pub mod cors;
pub mod error;
pub mod fallback;
pub mod hosts;
pub mod json;
pub mod pagination;
pub mod path;
`}</Code>
              <p>Acrescente <code>fallback</code>, <code>json</code>, <code>pagination</code> e <code>path</code>. Eles ficam disponíveis para os handlers.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Os handlers vão compartilhar paginação, validação da entrada e erros de rota. Prepare as conversões antes de montar os handlers, assim cada feature só precisa declarar as próprias regras.</p>
            <Subchapter title={<code>src/infra/http/json.rs</code>}>
              <p>Transforme os dados recebidos do Axum em valores que a aplicação pode usar. Quando a conversão falhar, devolva a rejeição no formato de erro da API.</p>
              <Code language="rust" path="src/infra/http/json.rs" checkpoint>{`use axum::{
    Json,
    extract::{FromRequest, Request},
};
use serde::de::DeserializeOwned;

use crate::infra::http::error::ApiError;

pub struct ApiJson<T: IntoCommand>(pub T::Command);

pub trait IntoCommand {
    type Command;

    fn into_command(self) -> Result<Self::Command, ApiError>;
}

impl<S, T> FromRequest<S> for ApiJson<T>
where
    S: Send + Sync,
    T: DeserializeOwned + IntoCommand,
{
    type Rejection = ApiError;

    async fn from_request(request: Request, state: &S) -> Result<Self, Self::Rejection> {
        let Json(value) = Json::<T>::from_request(request, state).await?;
        Ok(Self(value.into_command()?))
    }
}
`}</Code>
              <p>ApiJson usa o extrator do Axum e depois converte o DTO em comando. Assim erros da forma do JSON e erros de regras do domínio podem ter resultados próprios.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/path.rs</code>}>
              <p>Transforme os dados recebidos do Axum em valores que a aplicação pode usar. Quando a conversão falhar, devolva a rejeição no formato de erro da API.</p>
              <Code language="rust" path="src/infra/http/path.rs" checkpoint>{`use std::str::FromStr;

use axum::{
    extract::{FromRequestParts, Path},
    http::request::Parts,
};

use crate::infra::http::error::ApiError;

/// Extrai e converte um único parâmetro de caminho.
pub struct ApiPath<T>(pub T);

impl<S, T> FromRequestParts<S> for ApiPath<T>
where
    S: Send + Sync,
    T: FromStr + Send,
{
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let Path(value) = Path::<String>::from_request_parts(parts, state).await?;
        let value = value
            .parse()
            .map_err(|_| ApiError::BadRequest("parâmetro de caminho inválido".to_string()))?;
        Ok(Self(value))
    }
}
`}</Code>
              <p>ApiPath extrai os parâmetros da rota e padroniza a resposta se não for possível interpretar o formato.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/pagination.rs</code>}>
              <p>Transforme os dados recebidos do Axum em valores que a aplicação pode usar. Quando a conversão falhar, devolva a rejeição no formato de erro da API.</p>
              <Code language="rust" path="src/infra/http/pagination.rs" checkpoint>{`use axum::extract::{FromRequestParts, Query};
use axum::http::request::Parts;
use serde::{Deserialize, Serialize};

use crate::{
    infra::http::error::ApiError,
    shared::pagination::{Page, Pagination},
};

#[derive(Deserialize, utoipa::IntoParams)]
#[serde(deny_unknown_fields)]
#[into_params(parameter_in = Query)]
pub struct PaginationQuery {
    #[serde(default = "default_limit")]
    #[param(minimum = 1, maximum = 100, default = 50)]
    limit: u32,
    #[serde(default)]
    #[param(minimum = 0, maximum = 4294967295u64, default = 0)]
    offset: u32,
}

fn default_limit() -> u32 {
    Pagination::DEFAULT_LIMIT
}

pub struct ApiPagination(pub Pagination);

impl<S: Send + Sync> FromRequestParts<S> for ApiPagination {
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let Query(query) = Query::<PaginationQuery>::from_request_parts(parts, state)
            .await
            .map_err(|error| ApiError::BadRequest(error.body_text()))?;
        let pagination = Pagination::new(query.limit, query.offset)
            .map_err(|error| ApiError::BadRequest(error.to_string()))?;
        Ok(Self(pagination))
    }
}

#[derive(Serialize, utoipa::ToSchema)]
pub struct PageResponse<T> {
    items: Vec<T>,
    pagination: PaginationResponse,
}

#[derive(Serialize, utoipa::ToSchema)]
struct PaginationResponse {
    #[schema(minimum = 1, maximum = 100)]
    limit: u32,
    #[schema(minimum = 0, maximum = 4294967295u64)]
    offset: u32,
    has_more: bool,
}

impl<T> PageResponse<T> {
    pub fn from_page<U>(page: Page<U>) -> Self
    where
        T: From<U>,
    {
        Self {
            items: page.items.into_iter().map(T::from).collect(),
            pagination: PaginationResponse {
                limit: page.pagination.limit(),
                offset: page.pagination.offset(),
                has_more: page.has_more,
            },
        }
    }
}
`}</Code>
              <p>O extrator lê limit e offset, rejeita parâmetros desconhecidos ou repetidos e delega a validação numérica à paginação compartilhada.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/fallback.rs</code>}>
              <p>Uma chamada pode chegar a uma rota inexistente. Produza o formato de erro da API mesmo quando não houver um handler para o caminho.</p>
              <Code language="rust" path="src/infra/http/fallback.rs" checkpoint>{`use crate::infra::http::error::ApiError;

pub async fn not_found() -> ApiError {
    ApiError::NotFound("rota não encontrada".to_string())
}

pub async fn method_not_allowed() -> ApiError {
    ApiError::MethodNotAllowed
}
`}</Code>
              <p>Um caminho inexistente e um método que a rota não oferece recebem erros diferentes no mesmo formato JSON.</p>
            </Subchapter>
            <CodeExample language="text" title="Duas falhas antes do caso de uso">{`ID malformado no caminho → extrator Path → erro HTTP
Corpo JSON ilegível       → extrator Json → erro HTTP
`}</CodeExample>
            <p>Os extratores tratam os dados no formato enviado pelo cliente. O caso de uso pode receber valores que já passaram por essa fronteira.</p>
            <Glossary terms={["extractors", "serde", "pagination", "into_response"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Um pedido lento deve ocupar recursos por um tempo limitado. Defina o limite de requisições ativas e o trace que registra rota, status e duração sem incluir credenciais. Prepare também a assinatura dos logs e o sinal que encerra o servidor.</p>
            <Subchapter title={<code>src/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>database</code>, <code>http</code>, <code>shutdown</code>, <code>telemetry</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/mod.rs" checkpoint>{`pub mod database;
pub mod http;
pub mod shutdown;
pub mod telemetry;
`}</Code>
              <p>Acrescente <code>shutdown</code> e <code>telemetry</code> à infraestrutura global.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>concurrency</code>, <code>cors</code>, <code>error</code>, <code>fallback</code>, <code>hosts</code>, <code>json</code>, <code>pagination</code>, <code>path</code>, <code>trace</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/http/mod.rs">{`pub mod authentication;
pub mod concurrency;
pub mod cors;
pub mod error;
pub mod fallback;
pub mod hosts;
pub mod json;
pub mod pagination;
pub mod path;
pub mod trace;
`}</Code>
              <p>Registre os módulos de concorrência e rastreamento junto dos extratores.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/concurrency.rs</code>}>
              <p>Cada requisição ativa ocupa capacidade. Use uma vaga que possa ser devolvida automaticamente ao terminar o atendimento.</p>
              <Code language="rust" path="src/infra/http/concurrency.rs" checkpoint>{`use std::sync::Arc;

use axum::{
    extract::{Request, State},
    middleware::Next,
    response::Response,
};
use tokio::sync::Semaphore;

use crate::{config::http::MAX_REQUESTS, infra::http::error::ApiError};

#[derive(Clone)]
pub struct RequestLimit(Arc<Semaphore>);

impl Default for RequestLimit {
    fn default() -> Self {
        Self(Arc::new(Semaphore::new(MAX_REQUESTS)))
    }
}

pub async fn limit(
    State(limit): State<RequestLimit>,
    request: Request,
    next: Next,
) -> Result<Response, ApiError> {
    let _permit = limit
        .0
        .try_acquire_owned()
        .map_err(|_| ApiError::Overloaded)?;
    Ok(next.run(request).await)
}
`}</Code>
              <p>O semáforo limita o número de requisições em andamento. Sem vaga, o middleware devolve indisponibilidade e deixa o cliente tentar de novo.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/trace.rs</code>}>
              <p>A API precisa registrar como uma requisição terminou. Monte os eventos em torno do padrão da rota, do status e da duração.</p>
              <Code language="rust" path="src/infra/http/trace.rs" checkpoint>{`use std::time::Duration;

use axum::{
    body::Body,
    extract::MatchedPath,
    http::{Request, Response},
};
use tower_http::trace::{HttpMakeClassifier, TraceLayer};
use tracing::Span;

type RequestSpan = fn(&Request<Body>) -> Span;
type ResponseLogger = fn(&Response<Body>, Duration, &Span);

pub fn layer() -> TraceLayer<HttpMakeClassifier, RequestSpan, (), ResponseLogger> {
    TraceLayer::new_for_http()
        .make_span_with(request_span as RequestSpan)
        .on_request(())
        .on_response(log_response as ResponseLogger)
}

fn request_span(request: &Request<Body>) -> Span {
    let path = request
        .extensions()
        .get::<MatchedPath>()
        .map(MatchedPath::as_str)
        .unwrap_or("<unmatched>");

    tracing::info_span!(
        "http_request",
        method = %request.method(),
        path = %path,
    )
}

fn log_response(response: &Response<Body>, latency: Duration, span: &Span) {
    tracing::info!(
        parent: span,
        status = response.status().as_u16(),
        latency_ms = latency.as_secs_f64() * 1_000.0,
        "requisição concluída",
    );
}
`}</Code>
              <p>O trace registra o padrão da rota e o status. Isso permite identificar a operação no log sem anotar o UUID, cabeçalhos ou corpo de um cliente.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/telemetry.rs</code>}>
              <p>O filtro de logs já foi validado. Agora aplique-o ao assinante que recebe eventos e escreve o diagnóstico do processo.</p>
              <Code language="rust" path="src/infra/telemetry.rs" checkpoint>{`use tracing_subscriber::EnvFilter;

pub fn init(filter: EnvFilter) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    tracing_subscriber::fmt()
        .with_env_filter(filter)
        .with_writer(std::io::stderr)
        .try_init()
}
`}</Code>
              <p>Este módulo fornece <code>init</code>. Crie-o junto aos arquivos que formam esta etapa para disponibilizar essas operações.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/shutdown.rs</code>}>
              <p>O servidor precisa receber um sinal que peça o encerramento. Adapte o mecanismo do sistema operacional para o valor assíncrono que será aguardado.</p>
              <Code language="rust" path="src/infra/shutdown.rs" checkpoint>{`use std::{future::Future, io};

#[cfg(unix)]
pub fn signal() -> io::Result<impl Future<Output = ()>> {
    use tokio::signal::unix::{SignalKind, signal};

    let mut interrupt = signal(SignalKind::interrupt())?;
    let mut terminate = signal(SignalKind::terminate())?;

    Ok(async move {
        let signal = tokio::select! {
            _ = interrupt.recv() => "SIGINT",
            _ = terminate.recv() => "SIGTERM",
        };

        tracing::info!(
            signal,
            "encerramento solicitado; aguardando requisições em andamento"
        );
    })
}

#[cfg(windows)]
pub fn signal() -> io::Result<impl Future<Output = ()>> {
    let mut interrupt = tokio::signal::windows::ctrl_c()?;

    Ok(async move {
        interrupt.recv().await;
        tracing::info!(
            signal = "Ctrl+C",
            "encerramento solicitado; aguardando requisições em andamento"
        );
    })
}
`}</Code>
              <p>Este módulo fornece <code>signal</code>, <code>signal</code>. Crie-o junto aos arquivos que formam esta etapa para disponibilizar essas operações.</p>
            </Subchapter>
            <CodeExample language="text" title="Identifique a rota no log sem copiar o ID">{`Caminho recebido: /lists/2d783b2f-e5ae-437b-b638-cef522c87d34
Padrão da rota:   /lists/{id}
`}</CodeExample>
            <p>O middleware usa o padrão reconhecido pelo router. Chamadas a recursos diferentes da mesma rota ficam agrupadas sem guardar o ID específico.</p>
            <Glossary terms={["middleware", "tokio", "async"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Os extratores e as camadas de requisição estão prontos. Crie a pasta do servidor na raiz do projeto e defina os erros que ele poderá devolver.</p>
            <Code language="bash">{`mkdir -p src/infra/http/server
`}</Code>
            <p>No PowerShell, use <code>New-Item -ItemType Directory -Force src/infra/http/server</code>.</p>
            <Subchapter title={<code>src/infra/http/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>concurrency</code>, <code>cors</code>, <code>error</code>, <code>fallback</code>, <code>hosts</code>, <code>json</code>, <code>pagination</code>, <code>path</code>, <code>server</code>, <code>trace</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/http/mod.rs" checkpoint>{`pub mod authentication;
pub mod concurrency;
pub mod cors;
pub mod error;
pub mod fallback;
pub mod hosts;
pub mod json;
pub mod pagination;
pub mod path;
pub mod server;
pub mod trace;
`}</Code>
              <p>Acrescente <code>server</code> aos módulos HTTP.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/server/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>error</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/http/server/mod.rs">{`mod error;

pub use crate::infra::http::server::error::ServerError;
`}</Code>
              <p>Declare <code>error</code> e reexporte <code>ServerError</code>. Os próximos capítulos vão acrescentar o limite e a função que sobe o servidor.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/server/error.rs</code>}>
              <p>O código que sobe o servidor precisa distinguir uma falha de I/O de um encerramento que excedeu o prazo.</p>
              <Code language="rust" path="src/infra/http/server/error.rs" checkpoint>{`use crate::config::server::SHUTDOWN_TIMEOUT;
use std::io;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum ServerError {
    #[error("falha ao executar o servidor HTTP")]
    Io(#[source] io::Error),
    #[error("o encerramento gracioso excedeu {} segundos; o servidor foi encerrado à força", SHUTDOWN_TIMEOUT.as_secs())]
    ShutdownTimeout,
}
`}</Code>
              <p><code>Io</code> preserva a causa de uma falha de rede. <code>ShutdownTimeout</code> indica que o servidor teve de ser encerrado à força quando o prazo de encerramento gracioso acabou.</p>
            </Subchapter>
            <Glossary terms={["modules", "error_source", "thiserror"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Com os erros definidos, cuide da quantidade de conexões que o processo aceita. Crie a subpasta do controle de vagas na raiz do projeto.</p>
            <Code language="bash">{`mkdir -p src/infra/http/server/connections
`}</Code>
            <p>No PowerShell, use <code>New-Item -ItemType Directory -Force src/infra/http/server/connections</code>.</p>
            <Subchapter title={<code>src/infra/http/server/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>connections</code>, <code>error</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/http/server/mod.rs">{`mod connections;
mod error;

pub use crate::infra::http::server::error::ServerError;
`}</Code>
              <p>Mantenha <code>error</code> e acrescente o módulo privado <code>connections</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/server/connections/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>limiter</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/http/server/connections/mod.rs">{`mod limiter;

pub(super) use crate::infra::http::server::connections::limiter::ConnectionLimit;
`}</Code>
              <p>Declare o limitador e disponibilize o tipo para o módulo do servidor.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/server/connections/limiter.rs</code>}>
              <p>Uma conexão TCP pode ficar aberta sem executar uma requisição. Reserve uma vaga para cada conexão aceita e faça a vaga acompanhar o stream.</p>
              <Code language="rust" path="src/infra/http/server/connections/limiter.rs" checkpoint>{`use std::{
    future::{Ready, ready},
    io::{self, IoSlice},
    pin::Pin,
    sync::Arc,
    task::{Context, Poll},
};

use axum_server::accept::Accept;
use tokio::{
    io::{AsyncRead, AsyncWrite, ReadBuf},
    net::TcpStream,
    sync::{OwnedSemaphorePermit, Semaphore},
};

use crate::config::server::MAX_CONNECTIONS;

#[derive(Clone)]
pub(in crate::infra::http::server) struct ConnectionLimit(pub(super) Arc<Semaphore>);

impl Default for ConnectionLimit {
    fn default() -> Self {
        Self(Arc::new(Semaphore::new(MAX_CONNECTIONS)))
    }
}

impl<S> Accept<TcpStream, S> for ConnectionLimit {
    type Stream = LimitedConnection;
    type Service = S;
    type Future = Ready<io::Result<(Self::Stream, S)>>;

    fn accept(&self, stream: TcpStream, service: S) -> Self::Future {
        ready(
            self.0
                .clone()
                .try_acquire_owned()
                .map(|permit| {
                    (
                        LimitedConnection {
                            stream,
                            _permit: permit,
                        },
                        service,
                    )
                })
                .map_err(|_| {
                    io::Error::new(
                        io::ErrorKind::ConnectionRefused,
                        "limite de conexões atingido",
                    )
                }),
        )
    }
}

// A permissão acompanha o socket até seu fechamento, inclusive durante keep-alive.
pub(in crate::infra::http::server) struct LimitedConnection {
    stream: TcpStream,
    _permit: OwnedSemaphorePermit,
}

impl AsyncRead for LimitedConnection {
    fn poll_read(
        self: Pin<&mut Self>,
        cx: &mut Context<'_>,
        buffer: &mut ReadBuf<'_>,
    ) -> Poll<io::Result<()>> {
        Pin::new(&mut self.get_mut().stream).poll_read(cx, buffer)
    }
}

impl AsyncWrite for LimitedConnection {
    fn poll_write(
        self: Pin<&mut Self>,
        cx: &mut Context<'_>,
        buffer: &[u8],
    ) -> Poll<io::Result<usize>> {
        Pin::new(&mut self.get_mut().stream).poll_write(cx, buffer)
    }

    // O limitador deve preservar a escrita vetorizada do socket: ela permite
    // enviar vários buffers (como cabeçalhos e corpo) sem juntá-los antes.
    fn is_write_vectored(&self) -> bool {
        self.stream.is_write_vectored()
    }

    fn poll_write_vectored(
        self: Pin<&mut Self>,
        cx: &mut Context<'_>,
        buffers: &[IoSlice<'_>],
    ) -> Poll<io::Result<usize>> {
        Pin::new(&mut self.get_mut().stream).poll_write_vectored(cx, buffers)
    }

    fn poll_flush(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<io::Result<()>> {
        Pin::new(&mut self.get_mut().stream).poll_flush(cx)
    }

    fn poll_shutdown(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<io::Result<()>> {
        Pin::new(&mut self.get_mut().stream).poll_shutdown(cx)
    }
}
`}</Code>
              <p>O limitador usa um semáforo para reservar uma vaga ao aceitar a conexão. A vaga fica junto do stream e volta ao semáforo quando esse stream é descartado.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/server/connections/mod.rs</code>}>
              <p>Registre <code>limiter</code>, <code>tests</code> para que o compilador encontre os arquivos desta etapa. O atributo <code>#[cfg(test)]</code> inclui a declaração de testes quando o Cargo compila a suíte.</p>
              <Code language="rust" path="src/infra/http/server/connections/mod.rs" checkpoint>{`mod limiter;

pub(super) use crate::infra::http::server::connections::limiter::ConnectionLimit;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Substitua o arquivo para incluir os testes do limite de conexões.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/server/connections/tests.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/infra/http/server/connections/tests.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/infra/http/server/connections/tests.rs" checkpoint>{`use std::io::IoSlice;

use axum_server::accept::Accept;
use tokio::{
    io::{AsyncReadExt, AsyncWrite, AsyncWriteExt},
    net::{TcpListener, TcpStream},
};

use crate::{config::server::MAX_CONNECTIONS, infra::http::server::connections::ConnectionLimit};

#[tokio::test]
async fn preserves_vectored_writes_and_sends_buffers_in_order() {
    let listener = TcpListener::bind("127.0.0.1:0")
        .await
        .expect("a porta deveria abrir");
    let address = listener.local_addr().expect("o endereço deveria existir");
    let mut client = TcpStream::connect(address)
        .await
        .expect("o cliente deveria conectar");
    let (socket, _) = listener.accept().await.expect("o socket deveria chegar");
    let limit = ConnectionLimit::default();
    let (mut connection, ()) = limit
        .accept(socket, ())
        .await
        .expect("deveria haver capacidade");

    assert!(connection.is_write_vectored());
    let mut buffers = [IoSlice::new(b"cabecalhos\\r\\n\\r\\n"), IoSlice::new(b"corpo")];
    let mut remaining = buffers.as_mut_slice();
    while !remaining.is_empty() {
        let written = connection
            .write_vectored(remaining)
            .await
            .expect("a escrita vetorizada deveria funcionar");
        assert!(written > 0, "a escrita deveria progredir");
        IoSlice::advance_slices(&mut remaining, written);
    }
    connection
        .shutdown()
        .await
        .expect("a escrita deveria encerrar");

    let mut received = Vec::new();
    client
        .read_to_end(&mut received)
        .await
        .expect("o cliente deveria receber todos os buffers");
    assert_eq!(received, b"cabecalhos\\r\\n\\r\\ncorpo");
    drop(connection);
    assert_eq!(limit.0.available_permits(), MAX_CONNECTIONS);
}

#[tokio::test]
async fn clones_share_64_slots_and_dropping_a_socket_releases_capacity() {
    let listener = TcpListener::bind("127.0.0.1:0")
        .await
        .expect("a porta deveria abrir");
    let address = listener.local_addr().expect("o endereço deveria existir");
    let limit = ConnectionLimit::default();
    let mut clients = Vec::new();
    let mut connections = Vec::new();

    for _ in 0..64 {
        clients.push(
            TcpStream::connect(address)
                .await
                .expect("o cliente deveria conectar"),
        );
        let (socket, _) = listener.accept().await.expect("o socket deveria chegar");
        let (connection, ()) = limit
            .clone()
            .accept(socket, ())
            .await
            .expect("deveria haver capacidade");
        connections.push(connection);
    }
    let _extra = TcpStream::connect(address)
        .await
        .expect("o cliente deveria conectar");
    let (socket, _) = listener.accept().await.expect("o socket deveria chegar");
    assert!(limit.clone().accept(socket, ()).await.is_err());

    drop(connections.pop().expect("deveria existir uma conexão"));
    let _replacement = TcpStream::connect(address)
        .await
        .expect("o cliente deveria conectar");
    let (socket, _) = listener.accept().await.expect("o socket deveria chegar");
    let (replacement, ()) = limit
        .accept(socket, ())
        .await
        .expect("a vaga deveria ser liberada");
    connections.push(replacement);
    drop(connections);
    assert_eq!(limit.0.available_permits(), 64);
}
`}</Code>
              <p>Este arquivo verifica 2 cenários, entre eles <code>preserves_vectored_writes_and_sends_buffers_in_order</code>, <code>clones_share_64_slots_and_dropping_a_socket_releases_capacity</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="text" title="Dois limites para recursos diferentes">{`Conexão TCP aberta → ocupa uma vaga de conexão
Requisição em andamento → ocupa uma vaga de requisição
Conexão ociosa → pode continuar ocupando apenas a primeira vaga
`}</CodeExample>
            <p>O controle de conexões atua antes do router. O controle de requisições atua depois que o servidor recebe uma chamada.</p>
            <Glossary terms={["modules", "tcp_listener", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>O limitador está pronto. Agora ligue-o ao servidor e use o sinal de encerramento para dar às conexões ativas um prazo para terminar.</p>
            <Subchapter title={<code>src/infra/http/server/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>connections</code>, <code>error</code>, <code>serve</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/http/server/mod.rs">{`mod connections;
mod error;
mod serve;

pub use crate::infra::http::server::error::ServerError;
pub use crate::infra::http::server::serve::serve;
`}</Code>
              <p>Acrescente <code>serve</code> e reexporte a função para que a inicialização da API possa chamá-la.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/server/serve.rs</code>}>
              <p>Com o limitador pronto, monte o servidor e dê tempo para requisições ativas terminarem depois do sinal de encerramento.</p>
              <Code language="rust" path="src/infra/http/server/serve.rs" checkpoint>{`use std::{future::Future, net::SocketAddr};

use axum::Router;
use axum_server::{Handle, Server};
use tokio::{net::TcpListener, time::sleep};

use crate::{
    config::server::{HEADER_READ_TIMEOUT, SHUTDOWN_TIMEOUT},
    infra::http::server::{ServerError, connections::ConnectionLimit},
};

pub async fn serve(
    listener: TcpListener,
    app: Router,
    signal: impl Future<Output = ()> + Send + 'static,
) -> Result<(), ServerError> {
    let handle = Handle::new();
    let server = build_server(listener)
        .handle(handle.clone())
        .serve(app.into_make_service());
    let deadline = async {
        signal.await;
        handle.graceful_shutdown(None);
        sleep(SHUTDOWN_TIMEOUT).await;
    };

    tokio::select! {
        biased;
        result = server => result.map_err(ServerError::Io),
        () = deadline => {
            handle.shutdown();
            tracing::error!("prazo de encerramento gracioso esgotado; forçando encerramento");
            Err(ServerError::ShutdownTimeout)
        }
    }
}

fn build_server(listener: TcpListener) -> Server<SocketAddr, ConnectionLimit> {
    // Evita a detecção de protocolo antes de iniciar o prazo dos cabeçalhos.
    let mut server = Server::from_listener(listener)
        .acceptor(ConnectionLimit::default())
        .http1_only();
    server
        .http_builder()
        .http1()
        .header_read_timeout(HEADER_READ_TIMEOUT);
    server
}
`}</Code>
              <p><code>serve</code> monta o servidor com o limitador e espera pela conclusão ou pelo prazo de encerramento. O contador começa depois que o sinal chega, quando <code>graceful_shutdown</code> pede que as conexões terminem.</p>
            </Subchapter>
            <Glossary terms={["tcp_listener", "async", "tokio", "error_source"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Com o servidor montado, use uma conexão local e o relógio pausado do Tokio para conferir o prazo de encerramento.</p>
            <Subchapter title={<code>src/infra/http/server/mod.rs</code>}>
              <p>Registre <code>connections</code>, <code>error</code>, <code>serve</code>, <code>tests</code> para que o compilador encontre os arquivos desta etapa. O atributo <code>#[cfg(test)]</code> inclui a declaração de testes quando o Cargo compila a suíte.</p>
              <Code language="rust" path="src/infra/http/server/mod.rs" checkpoint>{`mod connections;
mod error;
mod serve;

pub use crate::infra::http::server::error::ServerError;
pub use crate::infra::http::server::serve::serve;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Substitua o arquivo para incluir os testes do servidor.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/server/tests.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/infra/http/server/tests.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/infra/http/server/tests.rs" checkpoint>{`use crate::infra::http::server::{ServerError, serve};
use axum::{Router, http::StatusCode, routing::get};
use std::{future::pending, io::Write, net::TcpStream, sync::Arc, time::Duration};
use tokio::{
    net::TcpListener,
    sync::{Notify, oneshot},
    time::Instant,
};

#[tokio::test(start_paused = true)]
async fn shutdown_deadline_starts_at_signal_and_expires_after_15_seconds() {
    let listener = TcpListener::bind("127.0.0.1:0")
        .await
        .expect("a porta deveria abrir");
    let address = listener
        .local_addr()
        .expect("o endereço deveria estar disponível");
    let started = Arc::new(Notify::new());
    let handler_started = started.clone();
    let app = Router::new().route(
        "/slow",
        get(move || {
            let started = handler_started.clone();
            async move {
                started.notify_one();
                pending::<StatusCode>().await
            }
        }),
    );
    let (sender, receiver) = oneshot::channel();
    let server = tokio::spawn(serve(listener, app, async move {
        receiver.await.expect("o sinal deveria ser enviado");
    }));
    let mut client = TcpStream::connect(address).expect("a conexão deveria abrir");
    client
        .write_all(b"GET /slow HTTP/1.1\\r\\nHost: localhost\\r\\n\\r\\n")
        .expect("a requisição deveria ser enviada");
    started.notified().await;

    tokio::time::advance(Duration::from_secs(60)).await;
    assert!(
        !server.is_finished(),
        "o prazo não deve começar antes do sinal"
    );
    let signaled_at = Instant::now();
    sender.send(()).expect("o sinal deveria chegar ao servidor");
    tokio::task::yield_now().await;
    tokio::time::advance(Duration::from_secs(14)).await;
    assert!(!server.is_finished());
    tokio::time::advance(Duration::from_secs(1)).await;

    let result = server.await.expect("a tarefa do servidor deveria terminar");
    assert!(matches!(result, Err(ServerError::ShutdownTimeout)));
    assert_eq!(signaled_at.elapsed(), Duration::from_secs(15));
}
`}</Code>
              <p>O teste <code>shutdown_deadline_starts_at_signal_and_expires_after_15_seconds</code> fixa o comportamento descrito pelo nome. Siga a preparação, a chamada exercitada e as asserções que comparam o resultado.</p>
            </Subchapter>
            <CodeExample language="text" title="Relógio de teste para o encerramento">{`acione o sinal → deixe uma requisição em andamento → avance o tempo → verifique o prazo
`}</CodeExample>
            <p>Pausar o relógio do Tokio permite testar a passagem do prazo sem precisar aguardar todos os segundos em tempo real.</p>
            <Glossary terms={["tcp_listener", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 153 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`authentication-and-configuration/
└── Cargo.toml
src/infra/
├── mod.rs
├── shutdown.rs
└── telemetry.rs
src/infra/http/
├── concurrency.rs
├── fallback.rs
├── json.rs
├── mod.rs
├── pagination.rs
├── path.rs
└── trace.rs
src/infra/http/server/
├── error.rs
├── mod.rs
├── serve.rs
└── tests.rs
src/infra/http/server/connections/
├── limiter.rs
├── mod.rs
└── tests.rs
`}</Code>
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
