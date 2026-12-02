import { Glossary } from "../../../components/glossary/Glossary"
import { Code } from "../../../components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { LessonReview } from "../../../components/lesson/LessonReview"
import { usePageMetadata } from "../../../usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Separar DTO, comando e entidade",
  "Compor rotas e compartilhar estado com Arc",
  "Padronizar extração, erros e respostas paginadas"
]

const chapters = {
  chapter1: { id: "adicione-as-dependencias-http", title: "1. Adicione as dependências HTTP" },
  chapter2: { id: "declare-o-http-compartilhado-e-os-modulos-de-listas", title: "2. Declare os módulos HTTP compartilhados" },
  chapter3: { id: "padronize-erros-e-adapte-as-entradas-http", title: "3. Padronize os erros HTTP" },
  implementJson: { id: "adapte-o-corpo-json", title: "4. Adapte o corpo JSON" },
  implementQueryAndPath: { id: "adapte-os-parametros-da-url", title: "5. Adapte os parâmetros da URL" },
  prepareAdapterTests: { id: "declare-os-testes-dos-adaptadores", title: "6. Declare os testes dos adaptadores" },
  testError: { id: "teste-o-formato-dos-erros", title: "7. Teste o formato dos erros" },
  testJson: { id: "teste-o-extrator-json", title: "8. Teste o extrator de JSON" },
  testPath: { id: "teste-o-extrator-de-rota", title: "9. Teste o extrator de rota" },
  state: { id: "prepare-o-estado-compartilhado", title: "10. Prepare o estado compartilhado" },
  featureModules: { id: "declare-os-modulos-http-de-listas", title: "11. Declare os módulos HTTP de listas" },
  chapter4: { id: "defina-as-respostas-e-implemente-as-rotas-de-leitura", title: "12. Defina as respostas e implemente as rotas de leitura" },
  chapter5: { id: "implemente-as-operacoes-de-escrita", title: "13. Implemente as operações de escrita" },
  listRoutes: { id: "monte-as-rotas-da-feature-de-listas", title: "14. Monte as rotas da feature de listas" },
  chapter6: { id: "monte-o-estado-conecte-as-rotas-e-inicie-o-servidor", title: "15. Conecte as rotas ao router principal" },
  chapter7: { id: "teste-as-listas-pelo-router", title: "16. Prepare o apoio dos testes HTTP" },
  testHttpEnvelope: { id: "test-http-envelope", title: "17. Teste os erros do router" },
  testCreateListHttp: { id: "test-create-list-http", title: "18. Teste a criação de listas" },
  testReadListHttp: { id: "test-read-list-http", title: "19. Teste a leitura de listas" },
  testWriteListHttp: { id: "test-write-list-http", title: "20. Teste atualização e exclusão de listas" },
  chapter8: { id: "confira-esta-versao", title: "21. Confira esta versão" },
  chapter9: { id: "confira-os-arquivos-da-aula", title: "22. Confira os arquivos da aula" },
  chapter10: { id: "experimente-pelo-terminal", title: "23. Experimente pelo terminal" },
  chapter11: { id: "confira-sua-compreensao", title: "24. Confira sua compreensão" },
}

export default function ListHttpLesson() {
  const { lesson, total, pagination } = getLessonPage("05-list-http")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Continue na pasta lists-and-tasks, a mesma que você criou no começo do curso. Crie os arquivos novos e substitua o conteúdo inteiro dos arquivos já existentes pelos blocos indicados.</p>
          <Chapter {...chapters.chapter1}>
            <p>Agora precisamos do Axum, de Tokio para o servidor e de Serde para JSON. Tower e serde_json ficam nas dependências dos testes de rota.</p>
            <Subchapter title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "lists-and-tasks"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8.9"
serde = { version = "1", features = ["derive"] }
sqlx = { version = "0.9.1", default-features = false, features = ["runtime-tokio", "sqlite", "derive"] }
thiserror = "2"
tokio = { version = "1", features = ["macros", "rt-multi-thread", "net"] }
uuid = { version = "1", features = ["v4"] }

[dev-dependencies]
serde_json = "1"
tower = { version = "0.5", features = ["util"] }
`}</Code>
              <p>A feature <code>derive</code> do Serde habilita <code>Serialize</code> e <code>Deserialize</code> via <code>#[derive(...)]</code>. Tokio passa para <code>[dependencies]</code>: <code>macros</code> habilita <code>#[tokio::main]</code>, <code>rt-multi-thread</code> fornece o runtime padrão desse atributo e <code>net</code> habilita <code>TcpListener</code>. Nos testes, <code>util</code> do Tower habilita <code>ServiceExt::oneshot</code> para enviar uma requisição ao router em memória.</p>
              <p><code>default-features = false</code> desliga os recursos opcionais padrão do SQLx. <code>runtime-tokio</code> integra o driver ao runtime assíncrono, <code>sqlite</code> habilita o banco local e <code>derive</code> disponibiliza <code>#[derive(sqlx::FromRow)]</code> para mapear os resultados das consultas.</p>
            </Subchapter>
            <Glossary terms={["cargo_features", "router", "tokio", "serde", "http_tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter2}>
            <p>Comece pela infraestrutura HTTP global. Os adaptadores de erro, corpo JSON, paginação e parâmetros de URL serão usados pelas duas features.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/infra/http
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/infra/http</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Registre <code>http</code> em <code>src/infra/mod.rs</code> e declare seus quatro módulos.</p>
            <Subchapter title={<code>src/infra/mod.rs</code>}>
              <Code language="rust" path="src/infra/mod.rs" checkpoint>{`pub mod database;
pub mod http;
`}</Code>
              <p>A infraestrutura compartilhada mantém <code>database</code> e acrescenta <code>http</code> para que os handlers possam importar os adaptadores.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/mod.rs</code>}>
              <Code language="rust" path="src/infra/http/mod.rs">{`pub mod error;
pub mod json;
pub mod pagination;
pub mod path;
`}</Code>
              <p>Este módulo expõe o formato de erro e os extratores de corpo JSON, paginação e parâmetros de caminho para listas e tarefas.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter3}>
            <p>As rotas vão devolver erros no mesmo formato. Prepare esse tipo antes dos extratores que retornam essas falhas.</p>
            <Subchapter title={<code>src/infra/http/error.rs</code>}>
              <Code language="rust" path="src/infra/http/error.rs" checkpoint>{`use axum::{
    Json,
    extract::rejection::JsonRejection,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde::Serialize;

#[derive(Debug)]
pub enum ApiError {
    BadRequest(String),
    NotFound(String),
    MethodNotAllowed,
    InvalidJson { status: StatusCode, message: String },
    ServiceUnavailable,
    Internal,
}

#[derive(Serialize)]
pub struct ErrorResponse {
    code: &'static str,
    message: String,
}

impl From<JsonRejection> for ApiError {
    fn from(error: JsonRejection) -> Self {
        Self::InvalidJson {
            status: error.status(),
            message: error.body_text(),
        }
    }
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let code = match &self {
            Self::BadRequest(_) => "invalid_request",
            Self::InvalidJson { .. } => "invalid_json",
            Self::NotFound(_) => "not_found",
            Self::MethodNotAllowed => "method_not_allowed",
            Self::ServiceUnavailable => "service_unavailable",
            Self::Internal => "internal_error",
        };
        let (status, message) = match self {
            Self::BadRequest(message) => (StatusCode::BAD_REQUEST, message),
            Self::NotFound(message) => (StatusCode::NOT_FOUND, message),
            Self::MethodNotAllowed => (
                StatusCode::METHOD_NOT_ALLOWED,
                "método não permitido".to_string(),
            ),

            Self::InvalidJson { status, message } => (status, message),

            Self::ServiceUnavailable => (
                StatusCode::SERVICE_UNAVAILABLE,
                "serviço temporariamente indisponível".to_string(),
            ),

            Self::Internal => (
                StatusCode::INTERNAL_SERVER_ERROR,
                "erro interno do servidor".to_string(),
            ),
        };

        (status, Json(ErrorResponse { code, message })).into_response()
    }
}
`}</Code>
              <p>Comece distinguindo os dois tipos deste arquivo. <code>ApiError</code> é o erro que o código Rust devolve. <code>ErrorResponse</code> é o DTO de saída, uma estrutura que descreve os campos <code>code</code> e <code>message</code> do JSON enviado ao cliente.</p>
              <ol>
                <li><strong>Defina o código e a mensagem.</strong> O primeiro <code>match</code> usa <code>&amp;self</code> para ler a variante e escolher um código estável, como <code>invalid_request</code>. O segundo consome <code>self</code> para obter o status HTTP e aproveitar a <code>String</code> da mensagem quando ela já vem na variante. Por exemplo, <code>BadRequest("nome obrigatório".to_string())</code> produz status 400 e corpo <code>&#123;"code":"invalid_request","message":"nome obrigatório"&#125;</code>.</li>
                <li><strong>Converta a rejeição do Axum.</strong> <code>From&lt;JsonRejection&gt;</code> guarda o status e o texto da rejeição em <code>InvalidJson</code>. Um JSON malformado pode resultar em 400 e um corpo JSON válido sem um campo obrigatório, em 422. Os dois saem com <code>code: "invalid_json"</code>, cada um com o status da rejeição original.</li>
                <li><strong>Monte a resposta HTTP.</strong> <code>#[derive(Serialize)]</code> permite ao Serde serializar <code>ErrorResponse</code>. A tupla <code>(status, Json(...))</code> aplica o status ao corpo JSON. O teste confere as quatro partes do contrato, que são o status, o cabeçalho <code>Content-Type</code>, o código e a mensagem.</li>
              </ol>
            </Subchapter>
            <Glossary terms={["http", "json", "into_response", "serde", "enum_match", "result"]} />
          </Chapter>
          <Chapter {...chapters.implementJson}>
            <p>Com o formato de erro definido, prepare o extrator que lê JSON e entrega um comando ao handler.</p>
            <Subchapter title={<code>src/infra/http/json.rs</code>}>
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
              <p><code>ApiJson&lt;T&gt;</code> recebe o tipo do DTO de entrada em <code>T</code>. O valor guardado no campo da struct de tupla é <code>T::Command</code>, o tipo que o DTO declara como resultado da conversão em <code>IntoCommand</code>.</p>
              <ol>
                <li><strong>Leia o corpo como DTO.</strong> Ao encontrar <code>ApiJson</code> como argumento de um handler, o Axum chama <code>FromRequest</code>. <code>Json::&lt;T&gt;::from_request</code> lê o corpo e o desserializa. A restrição <code>DeserializeOwned</code> permite construir um <code>T</code> que não toma emprestados dados do corpo original. O padrão <code>let Json(value) = ...</code> tira o DTO do wrapper <code>Json</code>. Como esse extrator consome o corpo, coloque-o por último na assinatura do handler.</li>
                <li><strong>Valide e transforme.</strong> Com o DTO em mãos, <code>value.into_command()</code> aplica as regras de conversão. No teste, <code>ExampleRequest</code> recebe <code>&#123;"name":"  Exemplo  "&#125;</code> e devolve a <code>String</code> <code>"Exemplo"</code>. Um nome só com espaços já é JSON válido, mas falha nessa segunda etapa com <code>ApiError::BadRequest</code>. Nas rotas de listas, esse passo entregará um <code>ListName</code> validado.</li>
                <li><strong>Propague a falha da etapa certa.</strong> O primeiro <code>?</code> usa o <code>From&lt;JsonRejection&gt;</code> do arquivo anterior. O segundo <code>?</code> propaga o <code>ApiError</code> que <code>into_command</code> já devolve. Se as duas etapas derem certo, <code>Self(...)</code> guarda o valor convertido em <code>ApiJson</code>.</li>
              </ol>
              <p><a href="https://docs.rs/axum/0.8.9/axum/struct.Json.html">Extração do corpo com Json no Axum</a></p>
            </Subchapter>
            <Glossary terms={["dto", "json", "extractors", "serde", "from_into", "result", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.implementQueryAndPath}>
            <p>Depois do corpo JSON, adapte os parâmetros que chegam na URL. A query configura a paginação e o caminho identifica o recurso.</p>
            <Subchapter title={<code>src/infra/http/pagination.rs</code>}>
              <Code language="rust" path="src/infra/http/pagination.rs" checkpoint>{`use axum::extract::{FromRequestParts, Query};
use axum::http::request::Parts;
use serde::{Deserialize, Serialize};

use crate::{
    infra::http::error::ApiError,
    shared::pagination::{Page, Pagination},
};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct PaginationQuery {
    #[serde(default = "default_limit")]
    limit: u32,
    #[serde(default)]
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

#[derive(Serialize)]
pub struct PageResponse<T> {
    items: Vec<T>,
    pagination: PaginationResponse,
}

#[derive(Serialize)]
struct PaginationResponse {
    limit: u32,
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
              <p>Este arquivo tem um DTO de entrada, <code>PaginationQuery</code>, e dois DTOs de saída, <code>PageResponse&lt;T&gt;</code> e <code>PaginationResponse</code>. A aplicação já tem <code>Pagination</code> e <code>Page&lt;U&gt;</code>, que são os tipos usados entre essas duas pontas.</p>
              <ol>
                <li><strong>Leia a query string.</strong> <code>Query::&lt;PaginationQuery&gt;</code> interpreta uma URL como <code>/lists?limit=2&amp;offset=3</code>. O Serde usa <code>default_limit()</code> (50) e <code>u32::default()</code> (0) para parâmetros ausentes. <code>deny_unknown_fields</code> rejeita nomes desconhecidos, como <code>limt</code>. Um valor como <code>limit=abc</code> também falha ao ser interpretado como <code>u32</code>.</li>
                <li><strong>Valide as regras da aplicação.</strong> <code>Pagination::new(query.limit, query.offset)</code> recebe os números que o Serde já leu. Por exemplo, <code>limit=0</code> cabe em <code>u32</code>, mas falha aqui, pois o limite aceito é de 1 a 100. As duas etapas transformam suas falhas em <code>ApiError::BadRequest</code>. O extrator implementa <code>FromRequestParts</code> porque a query vem da URL e pode ser lida sem consumir o corpo.</li>
                <li><strong>Converta os itens e copie os metadados.</strong> <code>from_page&lt;U&gt;</code> recebe <code>Page&lt;U&gt;</code>. A restrição <code>T: From&lt;U&gt;</code> permite aplicar <code>T::from</code> a cada item. Na listagem, isso transforma cada <code>List</code> em <code>ListResponse</code>. A resposta leva os itens, o limite, o deslocamento e <code>has_more</code>, já calculado na aplicação. Ao retornar <code>Json(PageResponse::from_page(page))</code>, o handler entrega esses DTOs ao Axum para serialização.</li>
              </ol>
              <p><a href="https://serde.rs/field-attrs.html">Atributos de campo do Serde</a></p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/path.rs</code>}>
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
        let Path(value) = Path::<String>::from_request_parts(parts, state)
            .await
            .map_err(|error| ApiError::BadRequest(error.body_text()))?;
        let value = value
            .parse()
            .map_err(|_| ApiError::BadRequest("parâmetro de caminho inválido".to_string()))?;
        Ok(Self(value))
    }
}
`}</Code>
              <p><code>ApiPath&lt;T&gt;</code> extrai um parâmetro da rota e o transforma no tipo que o handler pediu. Para <code>/items/42</code>, por exemplo, <code>42</code> é o segmento capturado pela rota. Em uma rota de listas real, o handler pede <code>ApiPath&lt;ListId&gt;</code> e espera um UUID.</p>
              <ol>
                <li><strong>Extraia o segmento como texto.</strong> <code>Path::&lt;String&gt;</code> localiza o parâmetro da rota e o decodifica. O padrão <code>let Path(value) = ...</code> entrega uma <code>String</code>. Se o Axum rejeitar o segmento, por exemplo com o segmento inválido <code>%FF</code>, o primeiro <code>map_err</code> transforma a rejeição em <code>ApiError::BadRequest</code>.</li>
                <li><strong>Converta para o tipo do handler.</strong> <code>T: FromStr</code> permite chamar <code>value.parse()</code>. O Rust infere <code>T</code> porque <code>Self(value)</code> precisa de um valor desse tipo. Na rota de teste, <code>ApiPath&lt;u32&gt;</code> transforma <code>"42"</code> em <code>42</code>. A entrada <code>"invalid"</code> chega como texto, falha no <code>parse()</code> e também recebe status 400. Um <code>ApiPath&lt;ListId&gt;</code> usará a implementação de <code>FromStr</code> do ID de lista.</li>
                <li><strong>Entregue o valor tipado.</strong> Se as duas etapas derem certo, o handler recebe <code>ApiPath(id)</code> e pode passar o ID ao caso de uso. O teste envia requisições ao router em memória e verifica o valor serializado no caso válido e o corpo de erro JSON nos outros casos.</li>
              </ol>
            </Subchapter>
            <Glossary terms={["extractors", "path_query", "pagination", "fallible_conversion", "serde", "result", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.prepareAdapterTests}>
            <p>Com os adaptadores implementados, declare a suíte que vai exercitá-los antes de montar as rotas de listas.</p>
            <Code language="bash">{`mkdir -p src/infra/http/tests
`}</Code>
            <p>A pasta reúne testes para o formato de erro e para os extratores.</p>
            <Subchapter title={<code>src/infra/http/mod.rs</code>}>
              <Code language="rust" path="src/infra/http/mod.rs" checkpoint>{`pub mod error;
pub mod json;
pub mod pagination;
pub mod path;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Acrescente o módulo de testes no fim da versão completa. <code>#[cfg(test)]</code> o carrega ao executar os testes.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/tests/mod.rs</code>}>
              <Code language="rust" path="src/infra/http/tests/mod.rs" checkpoint>{`mod error;
mod json;
mod path;
`}</Code>
              <p>Declare os cenários do erro HTTP, do JSON e do parâmetro de rota. A paginação também será exercitada pelo router nas próximas etapas.</p>
            </Subchapter>
            <Glossary terms={["cfg_test", "modules", "http_tests"]} />
          </Chapter>
          <Chapter {...chapters.testError}>
            <p>Com a suíte declarada, confira o formato que os clientes recebem quando ocorre um erro.</p>
            <Subchapter title={<code>src/infra/http/tests/error.rs</code>}>
              <Code language="rust" path="src/infra/http/tests/error.rs" checkpoint>{`use crate::infra::http::error::ApiError;
use axum::{body::to_bytes, http::StatusCode, response::IntoResponse};
use serde_json::json;

#[tokio::test]
async fn errors_use_expected_status_code_message_and_json_content_type() {
    for (error, expected_status, expected_code, expected_message) in [
        (
            ApiError::BadRequest("entrada inválida".to_string()),
            StatusCode::BAD_REQUEST,
            "invalid_request",
            "entrada inválida",
        ),
        (
            ApiError::NotFound("item não encontrado".to_string()),
            StatusCode::NOT_FOUND,
            "not_found",
            "item não encontrado",
        ),
        (
            ApiError::MethodNotAllowed,
            StatusCode::METHOD_NOT_ALLOWED,
            "method_not_allowed",
            "método não permitido",
        ),
        (
            ApiError::InvalidJson {
                status: StatusCode::UNSUPPORTED_MEDIA_TYPE,
                message: "JSON esperado".to_string(),
            },
            StatusCode::UNSUPPORTED_MEDIA_TYPE,
            "invalid_json",
            "JSON esperado",
        ),
        (
            ApiError::ServiceUnavailable,
            StatusCode::SERVICE_UNAVAILABLE,
            "service_unavailable",
            "serviço temporariamente indisponível",
        ),
        (
            ApiError::Internal,
            StatusCode::INTERNAL_SERVER_ERROR,
            "internal_error",
            "erro interno do servidor",
        ),
    ] {
        let response = error.into_response();
        assert_eq!(response.status(), expected_status, "{expected_code}");
        assert_eq!(response.headers()["content-type"], "application/json");
        let bytes = to_bytes(response.into_body(), 4096).await.unwrap();
        let body: serde_json::Value = serde_json::from_slice(&bytes).unwrap();
        assert_eq!(
            body,
            json!({"code": expected_code, "message": expected_message})
        );
    }
}
`}</Code>
              <p>O teste percorre as variantes de <code>ApiError</code>, chama <code>into_response()</code> e confere status, corpo JSON e <code>Content-Type</code>.</p>
            </Subchapter>
            <Glossary terms={["into_response", "http", "json", "http_tests", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testJson}>
            <p>Depois de conferir o envelope de erro, use um DTO de exemplo para testar a leitura e a conversão do corpo JSON.</p>
            <Subchapter title={<code>src/infra/http/tests/json.rs</code>}>
              <Code language="rust" path="src/infra/http/tests/json.rs" checkpoint>{`use crate::infra::http::{
    error::ApiError,
    json::{ApiJson, IntoCommand},
};
use axum::{
    body::Body,
    extract::{FromRequest, Request},
    http::StatusCode,
};
use serde::Deserialize;

#[derive(Deserialize)]
struct ExampleRequest {
    name: String,
}

impl IntoCommand for ExampleRequest {
    type Command = String;

    fn into_command(self) -> Result<Self::Command, ApiError> {
        let name = self.name.trim();
        if name.is_empty() {
            return Err(ApiError::BadRequest("nome obrigatório".to_string()));
        }
        Ok(name.to_string())
    }
}

async fn extract(body: &str, content_type: &str) -> Result<ApiJson<ExampleRequest>, ApiError> {
    let request = Request::builder()
        .header("content-type", content_type)
        .body(Body::from(body.to_owned()))
        .unwrap();
    ApiJson::<ExampleRequest>::from_request(request, &()).await
}

#[tokio::test]
async fn returns_converted_command_from_valid_json() {
    let ApiJson(name) = extract(r#"{"name":"  Exemplo  "}"#, "application/json")
        .await
        .unwrap();
    assert_eq!(name, "Exemplo");
}

#[tokio::test]
async fn preserves_command_validation_error() {
    let result = extract(r#"{"name":"   "}"#, "application/json").await;
    assert!(matches!(result, Err(ApiError::BadRequest(message)) if message == "nome obrigatório"));
}

#[tokio::test]
async fn preserves_json_rejection_statuses() {
    for (body, content_type, expected_status) in [
        (r#"{"name":"#, "application/json", StatusCode::BAD_REQUEST),
        ("{}", "application/json", StatusCode::UNPROCESSABLE_ENTITY),
        (
            r#"{"name":"Exemplo"}"#,
            "text/plain",
            StatusCode::UNSUPPORTED_MEDIA_TYPE,
        ),
    ] {
        let result = extract(body, content_type).await;
        assert!(
            matches!(result, Err(ApiError::InvalidJson { status, .. }) if status == expected_status),
            "status incorreto para {content_type}: {body}"
        );
    }
}
`}</Code>
              <p>O DTO e a função <code>extract</code> são a preparação dos cenários. Os testes verificam conversão válida, erro de validação e os status que vêm das rejeições nativas do Axum.</p>
            </Subchapter>
            <Glossary terms={["dto", "extractors", "serde", "json", "http_tests", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testPath}>
            <p>Por fim, exercite um parâmetro de rota válido, um valor que não vira número e um segmento que não pode ser decodificado.</p>
            <Subchapter title={<code>src/infra/http/tests/path.rs</code>}>
              <Code language="rust" path="src/infra/http/tests/path.rs" checkpoint>{`use crate::infra::http::path::ApiPath;
use axum::{
    Json, Router,
    body::{Body, to_bytes},
    http::{Request, StatusCode},
    response::Response,
    routing::get,
};
use serde_json::json;
use tower::ServiceExt;

async fn show_id(ApiPath(id): ApiPath<u32>) -> Json<u32> {
    Json(id)
}

async fn response_for(id: &str) -> Response {
    Router::new()
        .route("/items/{id}", get(show_id))
        .oneshot(
            Request::builder()
                .uri(format!("/items/{id}"))
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap()
}

#[tokio::test]
async fn converts_route_parameter_to_requested_type() {
    let response = response_for("42").await;
    assert_eq!(response.status(), StatusCode::OK);
    let bytes = to_bytes(response.into_body(), 1024).await.unwrap();
    assert_eq!(serde_json::from_slice::<u32>(&bytes).unwrap(), 42);
}

#[tokio::test]
async fn invalid_value_or_encoding_returns_json_bad_request() {
    for id in ["invalid", "%FF"] {
        let response = response_for(id).await;
        assert_eq!(response.status(), StatusCode::BAD_REQUEST, "{id}");
        assert_eq!(response.headers()["content-type"], "application/json");
        let bytes = to_bytes(response.into_body(), 4096).await.unwrap();
        let error: serde_json::Value = serde_json::from_slice(&bytes).unwrap();
        assert_eq!(error["code"], json!("invalid_request"));
        assert!(
            error["message"]
                .as_str()
                .is_some_and(|value| !value.is_empty())
        );
    }
}
`}</Code>
              <p>O router de teste tem uma rota que pede <code>ApiPath&lt;u32&gt;</code>. O <code>oneshot</code> simula a requisição. Os asserts comparam o JSON de sucesso ou o status e o envelope de erro.</p>
            </Subchapter>
            <Subchapter title="Rode os testes desta etapa">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando.</p>
              <Code language="bash">{`cargo test infra::http::tests
`}</Code>
              <p>O filtro seleciona os testes deste módulo. Espere <strong>6 testes aprovados</strong>.</p>
            </Subchapter>
            <Glossary terms={["path_query", "extractors", "http_tests", "http", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters.state}>
            <p>Com a infraestrutura HTTP pronta, prepare o estado que os handlers vão receber. Nesta etapa ele carrega os serviços de listas.</p>
            <p>Adicione <code>app_state</code> aos módulos de <code>main.rs</code>. A inicialização do servidor entra depois da montagem das rotas.</p>
            <Subchapter title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs">{`mod app_state;
mod features;
mod infra;
mod shared;

fn main() {}
`}</Code>
              <p>Registre <code>app_state</code> na raiz para tornar <code>AppState</code> acessível aos handlers. O corpo de <code>main</code> ainda fica vazio nesta etapa.</p>
            </Subchapter>
            <Subchapter title={<code>src/app_state.rs</code>}>
              <Code language="rust" path="src/app_state.rs" checkpoint>{`use crate::features::list::infra::services::ListServices;
use sqlx::SqlitePool;
use std::sync::Arc;

#[derive(Clone)]
pub struct AppState {
    pub lists: Arc<ListServices>,
}

impl AppState {
    pub fn new(database: SqlitePool) -> Self {
        Self {
            lists: Arc::new(ListServices::new(database)),
        }
    }
}
`}</Code>
              <p>AppState é o estado que o router compartilha com os handlers. Os casos de uso operam por meio dos serviços guardados nele.</p>
              <p>O Axum pode clonar o estado ao entregar <code>State&lt;AppState&gt;</code> a um handler. <code>#[derive(Clone)]</code> permite chamar <code>state.clone()</code>. O <code>Arc</code> mantém os serviços compartilhados entre os clones.</p>
            </Subchapter>
            <Glossary terms={["arc", "clone", "state", "modules"]} />
          </Chapter>
          <Chapter {...chapters.featureModules}>
            <p>Com o estado disponível, organize os arquivos HTTP da feature. Eles vão usar os adaptadores globais já implementados.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/list/infra/http
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/list/infra/http</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Registre <code>http</code> na infraestrutura da feature e declare os módulos dos handlers, das respostas e das rotas.</p>
            <Subchapter title={<code>src/features/list/infra/mod.rs</code>}>
              <Code language="rust" path="src/features/list/infra/mod.rs" checkpoint>{`pub mod http;
pub mod repositories;
pub mod services;
`}</Code>
              <p>A feature expõe sua borda <code>http</code> ao lado do repositório e dos serviços já montados.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/http/mod.rs</code>}>
              <Code language="rust" path="src/features/list/infra/http/mod.rs" checkpoint>{`mod error;

pub mod create_list;
pub mod delete_list;
pub mod get_list;
pub mod list_lists;
pub mod list_response;
pub mod routes;
pub mod update_list;
`}</Code>
              <p>O arquivo <code>error</code> fica privado porque só faz conversões para os handlers. Os demais módulos disponibilizam as operações, a resposta e o router da feature.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter4}>
            <p>Comece pelo DTO que define como a lista aparece no JSON. Depois use esse DTO nos handlers de busca por ID e listagem paginada.</p>
            <Subchapter title={<code>src/features/list/infra/http/list_response.rs</code>}>
              <Code language="rust" path="src/features/list/infra/http/list_response.rs" checkpoint>{`use serde::Serialize;

use crate::features::list::domain::list::List;

#[derive(Serialize)]
pub struct ListResponse {
    id: String,
    name: String,
}

impl From<List> for ListResponse {
    fn from(list: List) -> Self {
        Self {
            id: list.id.to_string(),
            name: list.name.into_inner(),
        }
    }
}
`}</Code>
              <p>ListResponse define a forma que o cliente recebe. O ID sai como string, embora seja um ListId nas camadas internas.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/http/error.rs</code>}>
              <Code language="rust" path="src/features/list/infra/http/error.rs" checkpoint>{`use crate::{
    features::list::{
        app::interfaces::list_repository::ListRepositoryError, domain::list_name::ListNameError,
    },
    infra::http::error::ApiError,
};

impl From<ListNameError> for ApiError {
    fn from(error: ListNameError) -> Self {
        Self::BadRequest(error.to_string())
    }
}

impl From<ListRepositoryError> for ApiError {
    fn from(error: ListRepositoryError) -> Self {
        match error {
            ListRepositoryError::Busy => Self::ServiceUnavailable,
            _ => Self::Internal,
        }
    }
}
`}</Code>
              <p>As implementações de <code>From</code> traduzem erros do domínio e do repositório para <code>ApiError</code>. Um nome inválido chega ao HTTP como 400, uma falha de disponibilidade como 503 e as demais falhas de persistência como 500.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/http/get_list.rs</code>}>
              <Code language="rust" path="src/features/list/infra/http/get_list.rs" checkpoint>{`use crate::{
    app_state::AppState,
    features::list::{domain::list_id::ListId, infra::http::list_response::ListResponse},
    infra::http::{error::ApiError, path::ApiPath},
};

use axum::{Json, extract::State};

pub async fn get_list(
    State(state): State<AppState>,
    ApiPath(id): ApiPath<ListId>,
) -> Result<Json<ListResponse>, ApiError> {
    let list = state
        .lists
        .get
        .execute(id)
        .await?
        .ok_or_else(|| ApiError::NotFound("lista não encontrada".to_string()))?;

    Ok(Json(list.into()))
}
`}</Code>
              <p><code>ApiPath</code> entrega um <code>ListId</code> válido ao handler. <code>get.execute(id)</code> busca a lista e <code>ok_or_else</code> transforma a ausência em 404. Se a lista existe, <code>into()</code> produz o DTO que <code>Json</code> envia ao cliente.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/http/list_lists.rs</code>}>
              <Code language="rust" path="src/features/list/infra/http/list_lists.rs" checkpoint>{`use crate::{
    app_state::AppState,
    features::list::infra::http::list_response::ListResponse,
    infra::http::{
        error::ApiError,
        pagination::{ApiPagination, PageResponse},
    },
};

use axum::{Json, extract::State};

pub async fn list_lists(
    State(state): State<AppState>,
    ApiPagination(pagination): ApiPagination,
) -> Result<Json<PageResponse<ListResponse>>, ApiError> {
    let page = state.lists.list.execute(pagination).await?;

    Ok(Json(PageResponse::from_page(page)))
}
`}</Code>
              <p><code>ApiPagination</code> entrega o limite e o deslocamento já validados. O caso de uso consulta a página e <code>PageResponse::from_page</code> converte seus itens para <code>ListResponse</code> antes da serialização.</p>
            </Subchapter>
            <Glossary terms={["dto", "state", "extractors", "pagination", "serde", "from_into", "enum_match", "into_response"]} />
          </Chapter>
          <Chapter {...chapters.chapter5}>
            <p>Com a leitura pronta, implemente criação, atualização e exclusão. Observe o status 201 na criação e o 204 sem corpo na exclusão.</p>
            <Subchapter title={<code>src/features/list/infra/http/create_list.rs</code>}>
              <Code language="rust" path="src/features/list/infra/http/create_list.rs" checkpoint>{`use crate::{
    app_state::AppState,
    features::list::{domain::list_name::ListName, infra::http::list_response::ListResponse},
    infra::http::{
        error::ApiError,
        json::{ApiJson, IntoCommand},
    },
};

use axum::{Json, extract::State, http::StatusCode};
use serde::Deserialize;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CreateListRequest {
    name: String,
}

impl IntoCommand for CreateListRequest {
    type Command = ListName;

    fn into_command(self) -> Result<ListName, ApiError> {
        Ok(ListName::try_from(self.name)?)
    }
}

pub async fn create_list(
    State(state): State<AppState>,
    ApiJson(name): ApiJson<CreateListRequest>,
) -> Result<(StatusCode, Json<ListResponse>), ApiError> {
    let list = state.lists.create.execute(name).await?;

    Ok((StatusCode::CREATED, Json(list.into())))
}

#[cfg(test)]
mod tests {
    use crate::features::list::infra::http::create_list::*;
    use axum::{body::Body, extract::FromRequest, http::Request};

    #[tokio::test]
    async fn validates_list_name_during_extraction() {
        let request = Request::builder()
            .header("content-type", "application/json")
            .body(Body::from(r#"{"name":"   "}"#))
            .expect("a requisição de teste deveria ser construída");

        let result = ApiJson::<CreateListRequest>::from_request(request, &()).await;
        assert!(matches!(result, Err(ApiError::BadRequest(_))));
    }
}
`}</Code>
              <p><code>ApiJson</code> desserializa <code>CreateListRequest</code> e chama <code>into_command</code> para construir um <code>ListName</code>. Com o nome validado, o handler chama o serviço e responde 201 com a lista criada. O teste verifica a validação durante a extração.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/http/update_list.rs</code>}>
              <Code language="rust" path="src/features/list/infra/http/update_list.rs" checkpoint>{`use crate::{
    app_state::AppState,
    features::list::{
        domain::{list_id::ListId, list_name::ListName},
        infra::http::list_response::ListResponse,
    },
    infra::http::{
        error::ApiError,
        json::{ApiJson, IntoCommand},
        path::ApiPath,
    },
};

use axum::{Json, extract::State};
use serde::Deserialize;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct UpdateListRequest {
    name: String,
}

impl IntoCommand for UpdateListRequest {
    type Command = ListName;

    fn into_command(self) -> Result<ListName, ApiError> {
        Ok(ListName::try_from(self.name)?)
    }
}

pub async fn update_list(
    State(state): State<AppState>,
    ApiPath(id): ApiPath<ListId>,
    ApiJson(name): ApiJson<UpdateListRequest>,
) -> Result<Json<ListResponse>, ApiError> {
    let list = state
        .lists
        .update
        .execute(id, name)
        .await?
        .ok_or_else(|| ApiError::NotFound("lista não encontrada".to_string()))?;

    Ok(Json(list.into()))
}
`}</Code>
              <p>O handler extrai o ID da URL e o novo nome validado do corpo. Se o caso de uso devolver <code>None</code>, a API responde 404. Quando a lista é atualizada, a resposta JSON traz os dados atualizados.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/list/infra/http/delete_list.rs</code>}>
              <Code language="rust" path="src/features/list/infra/http/delete_list.rs" checkpoint>{`use crate::{
    app_state::AppState,
    features::list::{
        app::interfaces::list_repository::DeleteListOutcome, domain::list_id::ListId,
    },
    infra::http::{error::ApiError, path::ApiPath},
};

use axum::{extract::State, http::StatusCode};

pub async fn delete_list(
    State(state): State<AppState>,
    ApiPath(id): ApiPath<ListId>,
) -> Result<StatusCode, ApiError> {
    let outcome = state.lists.delete.execute(id).await?;

    match outcome {
        DeleteListOutcome::Deleted => Ok(StatusCode::NO_CONTENT),
        DeleteListOutcome::NotFound => Err(ApiError::NotFound("lista não encontrada".to_string())),
    }
}
`}</Code>
              <p>O caso de uso devolve <code>Deleted</code> ou <code>NotFound</code>. O handler traduz esses resultados em 204 sem corpo ou 404 com erro em JSON.</p>
            </Subchapter>
            <Glossary terms={["router", "extractors", "dto", "serde", "json", "http", "enum_match", "into_response", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.listRoutes}>
            <p>Com todos os handlers prontos, reúna as cinco operações no router da feature. Em seguida ele será conectado ao router principal.</p>
            <Subchapter title={<code>src/features/list/infra/http/routes.rs</code>}>
              <Code language="rust" path="src/features/list/infra/http/routes.rs" checkpoint>{`use crate::{
    app_state::AppState,
    features::list::infra::http::{create_list, delete_list, get_list, list_lists, update_list},
};
use axum::{
    Router,
    routing::{get, post},
};
pub fn router() -> Router<AppState> {
    Router::new()
        .route(
            "/lists",
            post(create_list::create_list).get(list_lists::list_lists),
        )
        .route(
            "/lists/{id}",
            get(get_list::get_list)
                .put(update_list::update_list)
                .delete(delete_list::delete_list),
        )
}
`}</Code>
              <p>O router associa <code>GET</code> e <code>POST</code> a <code>/lists</code> e associa <code>GET</code>, <code>PUT</code> e <code>DELETE</code> a <code>/lists/&#123;id&#125;</code>. O tipo <code>Router&lt;AppState&gt;</code> indica que o estado ainda será fornecido pelo router principal.</p>
            </Subchapter>
            <Glossary terms={["router", "http", "path_query"]} />
          </Chapter>
          <Chapter {...chapters.chapter6}>
            <p>Com as rotas da feature completas, monte o router principal em <code>src/app/</code>. Ele vai reunir as rotas de listas, a rota de saúde e as respostas para rotas ou métodos indisponíveis.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/app
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/app</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Declare <code>router</code> em <code>app/mod.rs</code>. A declaração dos testes entra na próxima etapa.</p>
            <Subchapter title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs">{`mod app;
mod app_state;
mod features;
mod infra;
mod shared;

fn main() {}
`}</Code>
              <p>Declare <code>app</code> na raiz antes de montar seu router. O corpo de <code>main</code> ainda fica vazio.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/mod.rs</code>}>
              <Code language="rust" path="src/app/mod.rs">{`pub mod router;
`}</Code>
              <p>Declare o módulo público <code>router</code> para que <code>main.rs</code> possa chamá-lo depois de montado.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/router.rs</code>}>
              <Code language="rust" path="src/app/router.rs" checkpoint>{`use axum::Router;

use crate::{
    app_state::AppState, features::list::infra::http::routes as list_routes,
    infra::http::error::ApiError,
};

pub fn router(state: AppState) -> Router {
    Router::new()
        .merge(list_routes::router())
        .route(
            "/health",
            axum::routing::get(|| async { "API funcionando" }),
        )
        .fallback(|| async { ApiError::NotFound("rota não encontrada".to_string()) })
        .method_not_allowed_fallback(|| async { ApiError::MethodNotAllowed })
        .with_state(state)
}
`}</Code>
              <p><code>merge</code> junta as rotas de listas ao router principal. Os fallbacks padronizam as respostas 404 e 405, e <code>with_state</code> entrega o estado aos handlers.</p>
            </Subchapter>
            <p>Com <code>app::router::router</code> pronto, substitua <code>main.rs</code> pela versão que declara <code>app</code>, abre <code>todo.db</code> e sobe o servidor com esse router.</p>
            <Subchapter title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod app;
mod app_state;
mod features;
mod infra;
mod shared;

#[tokio::main]
async fn main() -> Result<(), String> {
    if std::env::args_os().nth(1).is_some() {
        return Err("argumentos extras não são aceitos. Execute com cargo run".to_string());
    }

    let database_path = "todo.db";
    let database = infra::database::sqlite::connection::open_database(database_path)
        .await
        .map_err(|error| format!("não foi possível abrir o banco {database_path}: {error}"))?;
    let state = app_state::AppState::new(database);
    let router = app::router::router(state);

    let address = "127.0.0.1:3000";
    let listener = tokio::net::TcpListener::bind(address)
        .await
        .map_err(|error| {
            format!("não foi possível abrir a porta do servidor em {address}: {error}")
        })?;

    println!("API disponível em http://{address}");

    axum::serve(listener, router)
        .await
        .map_err(|error| format!("falha durante a execução do servidor: {error}"))?;

    Ok(())
}
`}</Code>
              <p><code>main.rs</code> liga as peças que já construímos. <code>mod app;</code> registra o módulo que contém o router principal, e <code>#[tokio::main]</code> cria o runtime que executa a função assíncrona.</p>
              <ol>
                <li><strong>Confira os argumentos.</strong> O primeiro item de <code>args_os()</code> costuma ser o caminho do executável. <code>nth(1)</code> procura o item seguinte. Se ele existir, <code>main</code> devolve <code>Err</code> antes de abrir o banco. Por isso, rode <code>cargo run</code> sem passar argumentos ao programa.</li>
                <li><strong>Abra o banco.</strong> <code>open_database("todo.db")</code> abre o arquivo no diretório em que o programa foi executado e aplica os scripts de criação de tabelas e índices pelo SQLx. O <code>SqlitePool</code> retornado vai para <code>AppState::new(database)</code>, que monta os serviços usados pelos handlers.</li>
                <li><strong>Monte as rotas.</strong> <code>app::router::router(state)</code> recebe esse estado e devolve o router com as rotas de listas e de saúde. Cada handler poderá acessar os serviços por meio de <code>State</code>.</li>
                <li><strong>Reserve o endereço e inicie o servidor.</strong> <code>TcpListener::bind</code> abre <code>127.0.0.1:3000</code> para receber conexões da própria máquina. Depois que a porta estiver disponível, <code>axum::serve(listener, router)</code> usa o listener para receber requisições e o router para encaminhá-las ao handler correspondente. O <code>await</code> mantém o <code>main</code> esperando enquanto o servidor estiver em execução.</li>
              </ol>
              <p>As operações de abertura do banco, reserva da porta e execução do servidor podem falhar. Cada <code>map_err</code> converte o erro em uma <code>String</code> com o contexto da etapa, e <code>?</code> devolve esse erro sem executar o próximo passo. <code>Ok(())</code> é o retorno se a execução terminar com sucesso.</p>
            </Subchapter>
            <Glossary terms={["router", "state", "tcp_listener", "tokio", "async", "result", "question_mark", "http"]} />
          </Chapter>
          <Chapter {...chapters.chapter7}>
            <p>Com o router montado, prepare o banco em memória e os helpers para enviar requisições de teste.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/app/tests/lists
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/app/tests/lists</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/mod.rs</code>}>
              <Code language="rust" path="src/app/mod.rs" checkpoint>{`pub mod router;

#[cfg(test)]
mod tests;
`}</Code>
              <p><code>router</code> segue disponível na aplicação. O novo <code>mod tests</code> sob <code>#[cfg(test)]</code> inclui a suíte apenas ao compilar os testes.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <Code language="rust" path="src/app/tests/mod.rs" checkpoint>{`mod errors;
mod lists;
mod support;
`}</Code>
              <p>O módulo separa os testes de erros gerais dos testes de listas. <code>support</code> concentra os helpers usados pelos dois.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/lists/mod.rs</code>}>
              <Code language="rust" path="src/app/tests/lists/mod.rs" checkpoint>{`mod creation;
mod deletes;
mod listing;
mod updates;
`}</Code>
              <p>As declarações incluem os cenários de criação, exclusão, consulta e atualização na suíte de listas.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/support.rs</code>}>
              <Code language="rust" path="src/app/tests/support.rs" checkpoint>{`use crate::{
    app::router::router, app_state::AppState, infra::database::sqlite::connection::open_database,
};
use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, Response, StatusCode},
};
use serde_json::{Value, json};
use sqlx::SqlitePool;
use tower::ServiceExt;
pub async fn test_app() -> Router {
    test_app_with_database().await.0
}

pub async fn test_app_with_database() -> (Router, SqlitePool) {
    let database = open_database(":memory:")
        .await
        .expect("o banco deveria abrir");
    (router(AppState::new(database.clone())), database)
}

pub async fn request(app: &Router, method: &str, uri: &str, body: &str) -> Response<Body> {
    app.clone()
        .oneshot(
            Request::builder()
                .method(method)
                .uri(uri)
                .header("content-type", "application/json")
                .body(Body::from(body.to_owned()))
                .expect("a requisição deveria ser válida"),
        )
        .await
        .expect("o router deveria responder")
}

pub async fn json_body(response: Response<Body>) -> Value {
    let content_type = response
        .headers()
        .get("content-type")
        .expect("a resposta JSON deveria informar Content-Type");
    assert_eq!(content_type, "application/json");
    let bytes = to_bytes(response.into_body(), 1024 * 1024)
        .await
        .expect("o corpo deveria ser legível");
    serde_json::from_slice(&bytes).expect("a resposta deveria conter JSON")
}

pub fn default_page(items: Value) -> Value {
    json!({"items":items,"pagination":{"limit":50,"offset":0,"has_more":false}})
}

pub async fn create_list(app: &Router, name: &str) -> Value {
    let body = json!({"name": name});
    let response = request(app, "POST", "/lists", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}

pub async fn create_list_id(app: &Router) -> String {
    create_list(app, "Escola").await["id"]
        .as_str()
        .expect("a lista deveria ter um ID textual")
        .to_owned()
}
`}</Code>
              <p>Este arquivo prepara dados e funções de apoio para que os cenários de teste possam se concentrar no resultado da operação.</p>
            </Subchapter>
            <Glossary terms={["cfg_test", "modules", "http_tests", "router", "connection_pool", "memory_db", "json"]} />
          </Chapter>
          <Chapter {...chapters.testHttpEnvelope}>
            <p>Com a aplicação de teste pronta, confira as respostas para uma rota desconhecida e um método incorreto.</p>
            <Subchapter title={<code>src/app/tests/errors.rs</code>}>
              <Code language="rust" path="src/app/tests/errors.rs" checkpoint>{`use axum::http::StatusCode;

use crate::app::tests::support::{json_body, request, test_app};

#[tokio::test]
async fn unknown_route_returns_json_not_found() {
    let app = test_app().await;
    let response = request(&app, "GET", "/missing", "").await;
    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(
        json_body(response).await,
        serde_json::json!({"code": "not_found", "message": "rota não encontrada"})
    );
}

#[tokio::test]
async fn unsupported_method_returns_json_error_and_allowed_methods() {
    let app = test_app().await;
    let response = request(&app, "PATCH", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::METHOD_NOT_ALLOWED);
    let allow = response
        .headers()
        .get("allow")
        .expect("Allow deveria informar os métodos disponíveis")
        .to_str()
        .expect("Allow deveria conter texto");
    for method in ["GET", "POST"] {
        assert!(
            allow.split(',').any(|value| value.trim() == method),
            "Allow não contém {method}: {allow}"
        );
    }
    assert_eq!(
        json_body(response).await,
        serde_json::json!({"code": "method_not_allowed", "message": "método não permitido"})
    );
}
`}</Code>
              <p>Os dois testes enviam requisições ao router em memória. <code>GET /missing</code> verifica o 404 e o JSON <code>not_found</code>. <code>PATCH /lists</code> verifica o 405, o JSON <code>method_not_allowed</code> e se o cabeçalho <code>Allow</code> inclui <code>GET</code> e <code>POST</code>. Assim, o teste distingue uma URL que não existe de uma rota que existe e aceita outros métodos.</p>
            </Subchapter>
            <Glossary terms={["http", "http_tests", "json", "tests", "tokio"]} />
          </Chapter>
          <Chapter {...chapters.testCreateListHttp}>
            <p>Com o formato de erro conferido, envie requisições ao POST e verifique o que chega ao banco.</p>
            <Subchapter title={<code>src/app/tests/lists/creation.rs</code>}>
              <Code language="rust" path="src/app/tests/lists/creation.rs" checkpoint>{`use axum::http::StatusCode;
use serde_json::json;

use crate::app::tests::support::{default_page, json_body, request, test_app_with_database};

#[tokio::test]
async fn creates_and_persists_list_with_trimmed_name_and_uuid() {
    let (app, database) = test_app_with_database().await;
    let response = request(&app, "POST", "/lists", r#"{"name":"  Compras  "}"#).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let created = json_body(response).await;
    let id = created["id"]
        .as_str()
        .expect("a lista deveria ter um ID textual");
    uuid::Uuid::parse_str(id).expect("o ID retornado deveria ser um UUID válido");
    assert_eq!(created["name"], "Compras");

    let name: String = sqlx::query_scalar("SELECT name FROM lists WHERE id = ?1")
        .bind(id)
        .fetch_one(&database)
        .await
        .expect("a consulta deveria funcionar");
    assert_eq!(name, "Compras");
}

#[tokio::test]
async fn invalid_requests_return_json_errors_without_creating_lists() {
    let (app, database) = test_app_with_database().await;
    for (body, expected_status, expected_code) in [
        (
            r#"{"name":"   "}"#,
            StatusCode::BAD_REQUEST,
            "invalid_request",
        ),
        (r#"{"name":"#, StatusCode::BAD_REQUEST, "invalid_json"),
        (r#"{}"#, StatusCode::UNPROCESSABLE_ENTITY, "invalid_json"),
        (
            r#"{"name":123}"#,
            StatusCode::UNPROCESSABLE_ENTITY,
            "invalid_json",
        ),
        (
            r#"{"name":"Compras","extra":true}"#,
            StatusCode::UNPROCESSABLE_ENTITY,
            "invalid_json",
        ),
    ] {
        let response = request(&app, "POST", "/lists", body).await;
        assert_eq!(response.status(), expected_status, "{body}");
        let error = json_body(response).await;
        assert_eq!(error["code"], expected_code, "{body}");
        assert!(error["message"].is_string(), "{body}");
    }

    let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM lists")
        .fetch_one(&database)
        .await
        .expect("a consulta deveria funcionar");
    assert_eq!(count, 0);

    let response = request(&app, "GET", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([])));
}
`}</Code>
              <p>O teste de sucesso confere o UUID, o nome sem espaços nas pontas e a gravação no banco. Os testes de entrada inválida conferem os erros JSON e verificam que nenhuma lista foi criada.</p>
            </Subchapter>
            <Glossary terms={["http", "http_tests", "sqlx", "json", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testReadListHttp}>
            <p>Depois da criação, confira a leitura de uma lista por ID e a listagem no formato paginado.</p>
            <Subchapter title={<code>src/app/tests/lists/listing.rs</code>}>
              <Code language="rust" path="src/app/tests/lists/listing.rs" checkpoint>{`use crate::app::tests::support::{create_list, default_page, json_body, request, test_app};
use axum::http::StatusCode;
use serde_json::json;

#[tokio::test]
async fn returns_empty_when_no_lists_exist() {
    let app = test_app().await;
    let response = request(&app, "GET", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([])));
}

#[tokio::test]
async fn returns_created_list_by_id() {
    let app = test_app().await;
    let created = create_list(&app, "Compras").await;
    let id = created["id"]
        .as_str()
        .expect("a lista deveria ter um ID textual");
    let path = format!("/lists/{id}");

    let response = request(&app, "GET", &path, "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, created);
}

#[tokio::test]
async fn rejects_invalid_list_id() {
    let app = test_app().await;
    let response = request(&app, "GET", "/lists/invalid", "").await;
    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    let error = json_body(response).await;
    assert_eq!(error["code"], "invalid_request");
    assert!(error["message"].is_string());
}
`}</Code>
              <p>Os cenários conferem a página vazia, a busca de uma lista pelo ID criado e a rejeição HTTP de um ID inválido.</p>
            </Subchapter>
            <Glossary terms={["http", "http_tests", "pagination", "path_query", "json", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testWriteListHttp}>
            <p>Com a leitura verificada, confira como o router responde às duas operações que alteram dados existentes.</p>
            <Subchapter title={<code>src/app/tests/lists/updates.rs</code>}>
              <Code language="rust" path="src/app/tests/lists/updates.rs" checkpoint>{`use crate::app::tests::support::{create_list_id, default_page, json_body, request, test_app};
use axum::http::StatusCode;
use serde_json::json;

#[tokio::test]
async fn updates_list_and_exposes_updated_name_in_listing() {
    let app = test_app().await;
    let id = create_list_id(&app).await;
    let path = format!("/lists/{id}");

    let response = request(&app, "PUT", &path, r#"{"name":"Escola"}"#).await;
    assert_eq!(response.status(), StatusCode::OK);
    let updated = json_body(response).await;
    assert_eq!(updated, json!({"id": id, "name": "Escola"}));
    let response = request(&app, "GET", "/lists", "").await;
    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(json_body(response).await, default_page(json!([updated])));
}
`}</Code>
              <p>O teste envia um <code>PUT</code> e consulta a coleção depois para confirmar que o novo nome também aparece na listagem.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/lists/deletes.rs</code>}>
              <Code language="rust" path="src/app/tests/lists/deletes.rs" checkpoint>{`use crate::app::tests::support::{create_list_id, json_body, request, test_app};
use axum::{body::to_bytes, http::StatusCode};
#[tokio::test]
async fn deletes_list_and_returns_not_found_afterwards() {
    let app = test_app().await;
    let id = create_list_id(&app).await;
    let path = format!("/lists/{id}");

    let response = request(&app, "DELETE", &path, "").await;
    assert_eq!(response.status(), StatusCode::NO_CONTENT);
    assert!(
        to_bytes(response.into_body(), 1024)
            .await
            .expect("o corpo da resposta de exclusão deveria ser legível")
            .is_empty()
    );
    assert_eq!(
        request(&app, "GET", &path, "").await.status(),
        StatusCode::NOT_FOUND
    );
    assert_eq!(
        request(&app, "DELETE", &path, "").await.status(),
        StatusCode::NOT_FOUND
    );
}
`}</Code>
              <p>O teste exclui uma lista pelo ID e faz um novo <code>GET</code> para verificar se o router responde 404.</p>
            </Subchapter>
            <Glossary terms={["http", "http_tests", "path_query", "json", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter8}>
            <p>Com os arquivos desta aula no lugar, execute os comandos abaixo.</p>
            <p>Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p><code>--check</code> pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resultado esperado é 80 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter9}>
            <p>Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.</p>
            <Code language="text">{`lists-and-tasks/
├── Cargo.lock
├── Cargo.toml
└── src/
    ├── app/
    │   ├── mod.rs
    │   ├── router.rs
    │   └── tests/
    │       ├── errors.rs
    │       ├── lists/
    │       │   ├── creation.rs
    │       │   ├── deletes.rs
    │       │   ├── listing.rs
    │       │   ├── mod.rs
    │       │   └── updates.rs
    │       ├── mod.rs
    │       └── support.rs
    ├── app_state.rs
    ├── features/
    │   └── list/
    │       └── infra/
    │           ├── http/
    │           │   ├── create_list.rs
    │           │   ├── delete_list.rs
    │           │   ├── error.rs
    │           │   ├── get_list.rs
    │           │   ├── list_lists.rs
    │           │   ├── list_response.rs
    │           │   ├── mod.rs
    │           │   ├── routes.rs
    │           │   └── update_list.rs
    │           ├── mod.rs
    │           └── services.rs
    ├── infra/
    │   ├── http/
    │   │   ├── error.rs
    │   │   ├── json.rs
    │   │   ├── mod.rs
    │   │   ├── pagination.rs
    │   │   ├── path.rs
    │   │   └── tests/
    │   │       ├── error.rs
    │   │       ├── json.rs
    │   │       ├── mod.rs
    │   │       └── path.rs
    │   └── mod.rs
    └── main.rs
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter10}>
            <p>Com os testes passando, faça uma requisição ao servidor local e compare o status e o corpo da resposta.</p>
            <p>Na pasta lists-and-tasks, inicie o servidor. Abra outro terminal para enviar as requisições.</p>
            <Code language="bash">{`cargo run
`}</Code>
            <p>Deixe este processo rodando para que o servidor possa receber os comandos do próximo terminal.</p>
            <Code language="bash">{`xh --print=hb POST http://127.0.0.1:3000/lists name=Estudos
`}</Code>
            <p>O <code>xh</code> envia <code>name=Estudos</code> como campo de texto no JSON, e <code>--print=hb</code> mostra o status, os cabeçalhos e o corpo da resposta. A criação deve retornar 201 e incluir o ID da lista. Guarde esse ID para usar no exercício de tarefas.</p>
            <Code language="bash">{`xh --print=hb GET http://127.0.0.1:3000/lists limit==2 offset==0
`}</Code>
            <p>Use <code>==</code> para enviar parâmetros na URL. A consulta deve retornar 200 com <code>items</code> e <code>pagination</code>. Pare o servidor com Ctrl+C antes de mudar os arquivos da próxima aula.</p>
            <Glossary terms={["cargo_commands", "xh", "http", "json_format", "path_query", "pagination"]} />
          </Chapter>
          <Chapter {...chapters.chapter11}>
            <p>Depois de experimentar as listas no terminal, revise o caminho da requisição até o handler.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
