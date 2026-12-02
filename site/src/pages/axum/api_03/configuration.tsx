import { Glossary } from "~/components/glossary/Glossary"
import { Code, CodeExample } from "~/components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "~/components/lesson/Lesson"
import { LessonLayout } from "~/components/lesson/LessonLayout"
import { LessonPagination } from "~/components/lesson/LessonPagination"
import { LessonReview } from "~/components/lesson/LessonReview"
import { Card } from "~/components/ui/card"
import { usePageMetadata } from "~/usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Separar configuração de servidor, banco, HTTP e logs",
  "Validar .env, hosts e origens permitidas"
]

const chapters = [
  { id: "declare-as-dependencias-desta-etapa", title: "1. Declare as dependências desta etapa" },
  { id: "crie-os-caminhos-desta-etapa", title: "2. Configure as origens com CORS" },
  { id: "teste-as-origens-cors", title: "3. Teste as origens de CORS" },
  { id: "declare-os-modulos", title: "4. Defina os erros do HTTP" },
  { id: "prepare-o-formato-das-rejeicoes-http", title: "5. Prepare o formato das rejeições HTTP" },
  { id: "defina-host-e-origem", title: "6. Interprete o host e a porta" },
  { id: "compare-com-os-hosts-permitidos", title: "7. Compare a requisição com os hosts permitidos" },
  { id: "confira-as-politicas-e-as-mensagens", title: "8. Teste os hosts permitidos" },
  { id: "prepare-os-modulos-da-configuracao", title: "9. Prepare a pasta e os módulos de configuração" },
  { id: "valide-as-entradas-do-processo", title: "10. Leia o arquivo e o ambiente" },
  { id: "valide-servidor-banco-e-logs", title: "11. Valide servidor, banco e logs" },
  { id: "valide-a-configuracao-http", title: "12. Reúna as políticas HTTP e valide o segredo" },
  { id: "reuna-a-configuracao-da-aplicacao", title: "13. Reúna os quatro grupos em AppConfig" },
  { id: "prepare-o-exemplo-de-ambiente", title: "14. Prepare o modelo de ambiente" },
  { id: "teste-a-conversao-da-configuracao", title: "15. Teste a conversão da configuração" },
  { id: "confira-a-etapa-antes-de-continuar", title: "16. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "17. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "18. Confira sua compreensão" },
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
          <p>Imagine que a tela de tarefas rode na porta <code>5173</code> e a API na <code>8000</code>. Em outra máquina, a porta e o arquivo do banco podem mudar. Vamos definir onde esses valores são lidos, como a API descobre se pode usá-los e o que ela devolve quando uma requisição tem problema.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Acompanhe a configuração de ponta a ponta</p>
            <dl class="grid gap-3 sm:grid-cols-3">
              <div>
                <dt class="font-semibold">Ler</dt>
                <dd>Escolher o texto do processo ou do arquivo <code>.env</code>.</dd>
              </div>
              <div>
                <dt class="font-semibold">Validar</dt>
                <dd>Converter o texto em endereço, caminho, filtro, origens, hosts e chave.</dd>
              </div>
              <div>
                <dt class="font-semibold">Entregar</dt>
                <dd>Reunir os valores em <code>AppConfig</code> para a inicialização usar.</dd>
              </div>
            </dl>
          </Card>
          <p>Vamos escrever primeiro os tipos usados pelo HTTP. Mais adiante, você vai ver a configuração usar esses mesmos tipos. Os blocos com nome de arquivo mostram o que salvar no projeto. Os blocos com título de exemplo são recortes para acompanhar o raciocínio, com a entrada e seu efeito.</p>
          <Chapter {...chapters[0]}>
            <p>Antes de ler variáveis ou escrever um middleware, prepare o manifesto na raiz de <code>authentication-and-configuration</code>. Quando você rodar <code>cargo test</code> ou <code>cargo run</code>, o Cargo baixa o que estiver faltando e compila o projeto.</p>
            <Subchapter title={<code>Cargo.toml</code>}>
              <p>Substitua o manifesto pela versão completa. Nesta etapa vamos precisar de crates para três tarefas: ler configuração, preparar políticas HTTP e devolver erros em JSON.</p>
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
            </Subchapter>
            <p>As dependências novas cuidam de três partes da aula.</p>
            <ul>
              <li><strong>Leitura de configuração.</strong> <code>dotenvy</code> lê o arquivo <code>.env</code>, incluindo comentários e valores entre aspas. <code>url</code> interpreta origens e ajuda a validar os hosts permitidos.</li>
              <li><strong>Respostas HTTP.</strong> <code>axum</code> fornece tipos como <code>StatusCode</code> e <code>IntoResponse</code>. A feature <code>derive</code> de <code>serde</code> gera implementações de <code>Serialize</code> e <code>Deserialize</code>. Nesta aula usamos <code>Serialize</code> no corpo de erro. <code>serde_json</code> trabalha com JSON e, mais adiante, será usado para exportar o contrato OpenAPI. <code>utoipa</code> descreve o formato desse corpo com <code>ToSchema</code>.</li>
              <li><strong>Políticas e logs.</strong> Em <code>tower-http</code>, <code>cors</code> disponibiliza <code>CorsLayer</code> e <code>timeout</code> fornece o tipo de erro que identifica um prazo de leitura esgotado. <code>tracing</code> registra eventos com campos estruturados. A feature <code>env-filter</code> de <code>tracing-subscriber</code> disponibiliza <code>EnvFilter</code> para interpretar valores como <code>RUST_LOG=info</code>.</li>
            </ul>
            <p>Em <code>tokio</code>, <code>macros</code> habilita <code>#[tokio::test]</code> e <code>rt-multi-thread</code> fornece o runtime multithread. As adições são <code>time</code>, para medir e limitar prazos, e <code>sync</code>, que oferece primitivas de coordenação como o semáforo usado mais adiante.</p>
            <CodeExample language="rust" title="Exemplo de import — a feature cors libera este tipo">{`use tower_http::cors::CorsLayer;
`}</CodeExample>
            <Glossary terms={["cargo", "cargo_features"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Um frontend aberto em <code>http://localhost:5173</code> precisa de permissão para chamar a API em outra origem. Comece pela política de CORS. Na raiz do projeto, crie a pasta que vai receber essa política.</p>
            <Code language="bash">{`mkdir -p src/infra/http/cors
`}</Code>
            <p>A opção <code>-p</code> também cria as pastas intermediárias. No PowerShell, use <code>New-Item -ItemType Directory -Force src/infra/http/cors</code>.</p>
            <Subchapter title={<code>src/main.rs</code>}>
              <p>Antes de escrever a política de origens, ligue <code>infra</code> à árvore do binário. Troque o conteúdo de <code>main.rs</code> pela versão a seguir.</p>
              <Code language="rust" path="src/main.rs">{`mod features;
mod infra;
mod shared;

fn main() {
    println!("Hello, world!");
}
`}</Code>
              <p>Cada <code>mod</code> declara um módulo que o compilador precisa carregar. Aqui, <code>mod infra;</code> aponta para <code>src/infra/mod.rs</code>. A função <code>main</code> ainda só imprime <code>Hello, world!</code>. Vamos conectar a inicialização à configuração numa aula posterior.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/mod.rs</code>}>
              <p>Separe as decisões de HTTP dentro da infraestrutura. O módulo pai precisa declarar essa pasta antes que possamos declarar <code>cors</code> lá dentro.</p>
              <Code language="rust" path="src/infra/mod.rs" checkpoint>{`pub mod http;
`}</Code>
              <p><code>pub mod http;</code> carrega <code>src/infra/http/mod.rs</code> e deixa <code>http</code> disponível por <code>crate::infra::http</code>. Esse prefixo aparece nos imports das próximas etapas.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/mod.rs</code>}>
              <p>Comece com uma única política HTTP. Adicione <code>cors</code> ao módulo que acabou de ser declarado.</p>
              <Code language="rust" path="src/infra/http/mod.rs">{`pub mod cors;
`}</Code>
              <p><code>pub mod cors;</code> carrega <code>cors/mod.rs</code>. Com isso, o caminho <code>crate::infra::http::cors</code> pode servir de ponto de entrada para a política de origens.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/cors/mod.rs</code>}>
              <p>A implementação fica em <code>config.rs</code>. Exponha apenas os tipos que outros módulos vão precisar para ler uma lista de origens e tratar falhas de configuração.</p>
              <Code language="rust" path="src/infra/http/cors/mod.rs">{`mod config;

pub use crate::infra::http::cors::config::{CorsConfig, CorsConfigError};
`}</Code>
              <p><code>mod config;</code> mantém o módulo privado. <code>pub use</code> reexporta os dois tipos por um caminho mais curto. Em <code>src/config/http.rs</code>, por exemplo, você vai importar <code>CorsConfig</code> assim:</p>
              <CodeExample language="rust" title="Exemplo de import — o tipo fica acessível pelo módulo cors">{`use crate::infra::http::cors::CorsConfig;
`}</CodeExample>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/cors/config.rs</code>}>
              <p>Imagine que a tela de tarefas esteja em <code>http://localhost:5173</code> e faça um <code>POST</code> para a API em <code>http://127.0.0.1:8000</code>. O navegador trata a tela e a API como origens diferentes. Vamos ler uma lista de origens autorizadas e entregá-la a uma camada que informa ao navegador quais métodos e cabeçalhos são permitidos.</p>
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
              <ol>
                <li><strong>Da configuração até os valores HTTP.</strong> A implementação de <code>FromStr</code> permite chamar <code>texto.parse::&lt;CorsConfig&gt;()</code>. Ela tira os espaços das pontas, separa as entradas por vírgula e aplica <code>parse_origin</code> a cada uma. O <code>collect::&lt;Result&lt;Vec&lt;_&gt;, _&gt;&gt;()</code> devolve um vetor quando todas são válidas. Se uma falhar, devolve o primeiro erro.</li>
                <li><strong>Validação antes da normalização.</strong> Uma origem precisa de esquema e host, com porta opcional. O código examina o texto original antes de chamar <code>Url::parse</code>, porque o parser pode normalizar detalhes e esconder um caminho digitado por engano. Depois, <code>url.origin().ascii_serialization()</code> produz o formato usado pelo navegador. Uma porta padrão, como <code>443</code> no HTTPS, é omitida.</li>
                <li><strong>Da lista para a camada do servidor.</strong> <code>into_layer(self)</code> consome a configuração e entrega as origens a <code>CorsLayer</code>. Os métodos permitidos são os que a API vai usar. <code>CONTENT_TYPE</code> permite identificar JSON e <code>AUTHORIZATION</code> permite enviar o token. Quando a variável está ausente, a configuração usará as duas origens locais de <code>Default</code>.</li>
              </ol>
              <CodeExample language="rust" title="Exemplo de uso — duas origens viram uma camada CORS">{`let config = " HTTPS://TODO.EXAMPLE.COM:443, http://localhost:5173 "
    .parse::<CorsConfig>()
    .expect("as origens do exemplo são válidas");

// Origens normalizadas: https://todo.example.com e http://localhost:5173.
let layer = config.into_layer();
`}</CodeExample>
              <p>Um endereço como <code>http://localhost:5173/tarefas</code> dá <code>InvalidOrigin</code>. A origem é a combinação de esquema, host e porta. CORS é a política usada pelo navegador para decidir se uma página pode acessar uma resposta de outra origem. O servidor continua responsável por autenticar a pessoa e autorizar cada operação.</p>
            </Subchapter>
            <Glossary terms={["cors", "http", "middleware", "modules", "fallible_conversion", "iterators"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Já conseguimos construir a política a partir de texto. Agora verifique o que o parser aceita e o que ele recusa antes de passar aos erros HTTP.</p>
            <Subchapter title={<code>src/infra/http/cors/mod.rs</code>}>
              <p>A política está montada. Para testar entradas válidas e inválidas, adicione <code>tests.rs</code> à árvore compilada pelo Cargo em modo de teste. Substitua <code>mod.rs</code> por esta versão.</p>
              <Code language="rust" path="src/infra/http/cors/mod.rs" checkpoint>{`mod config;

pub use crate::infra::http::cors::config::{CorsConfig, CorsConfigError};

#[cfg(test)]
mod tests;
`}</Code>
              <p><code>#[cfg(test)]</code> condiciona a próxima declaração. Em <code>cargo test</code>, <code>mod tests;</code> inclui <code>cors/tests.rs</code>. O binário de <code>cargo run</code> fica só com a implementação da política.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/cors/tests.rs</code>}>
              <p>A lista de origens pode vir de texto digitado à mão. Exercite casos que parecem parecidos para garantir que um formato inválido seja rejeitado antes de chegar à camada HTTP.</p>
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
              <ol>
                <li>O primeiro teste chama <code>.parse()</code> sobre duas origens separadas por vírgula e confere a lista resultante com <code>assert_eq!</code>. Os espaços em volta das entradas desaparecem.</li>
                <li>Uma variável em branco dispara <code>EmptyOrigins</code>. A lista de casos inválidos cobre, entre outros, porta fora do intervalo, caminho e credenciais. Cada volta do <code>for</code> precisa falhar e imprime a entrada se alguma passar.</li>
                <li>O último teste usa pares de entrada e saída esperada. Compare <code>http://LOCALHOST:80</code>, que vira <code>http://localhost</code>, com <code>http://localhost:5173</code>, que mantém a porta.</li>
              </ol>
              <CodeExample language="rust" title="Exemplo de asserção — caminho faz o parser rejeitar a origem">{`let result = "http://localhost:5173/tarefas".parse::<CorsConfig>();
assert!(matches!(result, Err(CorsConfigError::InvalidOrigin(_))));
`}</CodeExample>
            </Subchapter>
            <Glossary terms={["cors", "tests", "cfg_test", "result", "fallible_conversion"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>Com CORS definido, prepare o tipo que representa as falhas do HTTP. Na raiz do projeto, crie a pasta de erros e acrescente seu módulo ao lado de <code>cors</code>.</p>
            <Code language="bash">{`mkdir -p src/infra/http/error
`}</Code>
            <p>No PowerShell, use <code>New-Item -ItemType Directory -Force src/infra/http/error</code>.</p>
            <Subchapter title={<code>src/infra/http/mod.rs</code>}>
              <p>Além de decidir quais origens são permitidas, o HTTP precisa comunicar falhas. Substitua <code>http/mod.rs</code> para incluir o novo módulo de erros.</p>
              <Code language="rust" path="src/infra/http/mod.rs">{`pub mod cors;
pub mod error;
`}</Code>
              <p>A versão acumula <code>cors</code> e <code>error</code>. O import <code>use crate::infra::http::error::ApiError;</code> passa a fazer sentido assim que o módulo abaixo reexportar o tipo.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/error/mod.rs</code>}>
              <p>Comece só pelo tipo que os handlers e as camadas vão devolver quando houver uma falha.</p>
              <Code language="rust" path="src/infra/http/error/mod.rs">{`mod api_error;

pub use crate::infra::http::error::api_error::ApiError;
`}</Code>
              <p><code>mod api_error;</code> carrega <code>api_error.rs</code>. O <code>pub use</code> dá aos outros módulos acesso ao tipo por <code>crate::infra::http::error::ApiError</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/error/api_error.rs</code>}>
              <p>Um host inválido e um erro no banco pedem respostas diferentes. Vamos dar uma variante a cada tipo de falha para que quem a detecta possa devolver um valor Rust, deixando a escolha do status e do JSON para outro arquivo.</p>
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
              <ol>
                <li>Falhas como <code>HostNotAllowed</code> têm significado suficiente no nome da variante. Outras, como <code>NotFound(String)</code>, levam uma mensagem específica.</li>
                <li><code>InvalidJson</code> e <code>InvalidPath</code> preservam o status e a mensagem fornecidos pelo extrator do Axum. O código de resposta poderá aproveitar esses dois valores.</li>
                <li><code>Internal</code> e <code>ServiceUnavailable</code> carregam uma causa de erro em <code>Box&lt;dyn Error + Send + Sync&gt;</code>. A caixa permite guardar diferentes tipos de erro pelo contrato comum <code>Error</code>. <code>Send + Sync</code> impõe que o valor possa ser movido e suas referências compartilhadas entre threads com segurança.</li>
              </ol>
              <CodeExample language="rust" title="Exemplo de uso — o caso de uso devolveu tarefa inexistente">{`let error = ApiError::NotFound("tarefa não encontrada".to_string());
`}</CodeExample>
              <p>Por enquanto, <code>error</code> é um valor Rust. O próximo capítulo mostra como o Axum o transforma numa resposta <code>404</code>.</p>
            </Subchapter>
            <Glossary terms={["modules", "http", "enum_match", "error_source"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Com <code>ApiError</code> definido, complete a pasta de erros. A resposta vai ter um status HTTP e um corpo JSON com <code>code</code> e <code>message</code>.</p>
            <Subchapter title={<code>src/infra/http/error/mod.rs</code>}>
              <p>Agora precisamos de dois arquivos ao lado do enum. Um converte <code>ApiError</code> em resposta e o outro converte rejeições do Axum em <code>ApiError</code>. Registre os dois no módulo.</p>
              <Code language="rust" path="src/infra/http/error/mod.rs">{`mod api_error;
mod rejections;
mod response;

pub use crate::infra::http::error::api_error::ApiError;
pub use crate::infra::http::error::response::ErrorResponse;
`}</Code>
              <p>O módulo <code>rejections</code> acrescenta implementações de <code>From</code>, que podem ser usadas por <code>ApiError::from(rejection)</code>. O <code>pub use</code> de <code>ErrorResponse</code> dá acesso ao formato do corpo para quem for documentar as rotas.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/error/response.rs</code>}>
              <p>O cliente precisa distinguir falhas sem interpretar frases em português. Vamos devolver sempre dois campos no JSON, <code>code</code> para o programa e <code>message</code> para quem usa a API. Abra o <code>match</code> procurando a variante <code>NotFound</code> e acompanhe os três valores que ela produz.</p>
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
              <ol>
                <li><strong>O código público.</strong> <code>ErrorCode</code> nomeia os valores que podem aparecer no campo <code>code</code>. <code>Serialize</code> permite gerar o JSON e <code>#[serde(rename_all = "snake_case")]</code> escreve <code>HostNotAllowed</code> como <code>host_not_allowed</code>. <code>ToSchema</code> descreve o formato no OpenAPI.</li>
                <li><strong>O mapeamento.</strong> Cada braço do <code>match</code> devolve a tupla <code>(status, code, message)</code>. Alguns braços reutilizam o texto ou status guardado na variante. <code>RequestTimeout</code> usa <code>BODY_TIMEOUT</code> para manter a mensagem em sintonia com o prazo. A constante entra no capítulo de configuração HTTP.</li>
                <li><strong>A resposta que sai.</strong> <code>Json(ErrorResponse &#123; code, message &#125;)</code> serializa o corpo. A tupla <code>(status, Json(...))</code> implementa <code>IntoResponse</code> no Axum, então o último <code>.into_response()</code> monta a resposta HTTP.</li>
              </ol>
              <CodeExample language="json" title="Resultado de ApiError::NotFound — HTTP 404">{`{
  "code": "not_found",
  "message": "tarefa não encontrada"
}
`}</CodeExample>
              <p>Compare com <code>Internal(error)</code>. O <code>tracing::error!</code> registra a causa para quem opera a API. O cliente recebe <code>500</code>, <code>internal_error</code> e uma mensagem fixa. <code>ServiceUnavailable(error)</code> registra um aviso e responde <code>503</code> com uma indicação de que vale tentar de novo.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/error/rejections.rs</code>}>
              <p>Às vezes a requisição falha antes de chegar à lógica da rota. O extrator <code>Json</code> pode falhar ao ler o corpo e <code>Path</code> pode falhar ao interpretar um parâmetro. Vamos adaptar essas rejeições para o mesmo formato de erro.</p>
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
              <ol>
                <li><code>From&lt;JsonRejection&gt;</code> e <code>From&lt;PathRejection&gt;</code> dizem como construir um <code>ApiError</code> a partir de cada rejeição. Na maioria dos casos o adaptador preserva o valor de <code>status()</code> e o texto de <code>body_text()</code>.</li>
                <li>Na rejeição de JSON, a falha pode ser um prazo de leitura esgotado em uma camada mais interna. <code>source()</code> devolve a causa imediata. O <code>while let</code> repete a busca até achar um <code>TimeoutError</code> ou chegar ao fim da cadeia.</li>
                <li><code>source.is::&lt;TimeoutError&gt;()</code> verifica o tipo concreto da causa. Ao encontrar o timeout, a conversão devolve <code>RequestTimeout</code>, que o arquivo anterior mapeia para <code>408</code>.</li>
              </ol>
              <CodeExample language="rust" title="Exemplo de uso — o handler converte a rejeição em ApiError">{`let Json(input) = payload.map_err(ApiError::from)?;
// payload: Result<Json<Entrada>, JsonRejection>
// Em caso de erro, ? encerra o handler e o Axum converte ApiError em resposta.
`}</CodeExample>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/error/mod.rs</code>}>
              <p>Agora que a conversão existe, registre um teste para o caso em que a causa técnica deve ficar de fora do corpo público. Use esta versão cumulativa do módulo.</p>
              <Code language="rust" path="src/infra/http/error/mod.rs" checkpoint>{`mod api_error;
mod rejections;
mod response;

pub use crate::infra::http::error::api_error::ApiError;
pub use crate::infra::http::error::response::ErrorResponse;

#[cfg(test)]
mod tests;
`}</Code>
              <p><code>#[cfg(test)] mod tests;</code> carrega <code>error/tests.rs</code> em <code>cargo test</code>. As reexportações de <code>ApiError</code> e <code>ErrorResponse</code> continuam valendo.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/error/tests.rs</code>}>
              <p>Um erro interno pode conter detalhes do banco. Teste a resposta no limite público: status e bytes que o cliente receberia.</p>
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
              <ol>
                <li>O teste constrói uma falha com um texto identificável e chama <code>into_response()</code>, como o Axum faria com um erro retornado pelo handler.</li>
                <li><code>to_bytes</code> lê o corpo assíncrono. O argumento <code>1024</code> é o limite de leitura usado neste teste. <code>.await</code> espera pelos bytes antes da comparação.</li>
                <li>A primeira asserção exige <code>500</code>. A segunda compara o JSON inteiro como bytes. O prefixo <code>br#</code> permite colocar aspas de JSON no literal sem escapá-las.</li>
              </ol>
              <CodeExample language="json" title="Corpo público esperado — a causa fica nos logs">{`{
  "code": "internal_error",
  "message": "erro interno do servidor"
}
`}</CodeExample>
              <p>Rode a suíte ao fim da aula, quando <code>BODY_TIMEOUT</code> estiver definido.</p>
            </Subchapter>
            <Glossary terms={["http", "json", "into_response", "error_source", "tests"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>CORS olha a origem da página que fez a chamada. Agora vamos validar o destino informado pela própria requisição. Na raiz do projeto, execute o comando abaixo para criar a pasta <code>hosts</code>. Vamos usar <code>ApiError</code> para rejeitar destinos inválidos ou fora da lista.</p>
            <Code language="bash">{`mkdir -p src/infra/http/hosts
`}</Code>
            <p>No PowerShell, use <code>New-Item -ItemType Directory -Force src/infra/http/hosts</code>.</p>
            <Subchapter title={<code>src/infra/http/mod.rs</code>}>
              <p>O controle de origens já existe. Acrescente separadamente a política para o destino informado pela requisição.</p>
              <Code language="rust" path="src/infra/http/mod.rs" checkpoint>{`pub mod cors;
pub mod error;
pub mod hosts;
`}</Code>
              <p><code>pub mod hosts;</code> abre o caminho <code>crate::infra::http::hosts</code>. <code>cors</code> e <code>error</code> ficam na mesma árvore e podem ser usados juntos na montagem do router.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/hosts/mod.rs</code>}>
              <p>Vamos dividir a política em três partes: entender um host, ler a lista de destinos permitidos e conferir uma requisição. Declare os arquivos aqui.</p>
              <Code language="rust" path="src/infra/http/hosts/mod.rs">{`mod authority;
mod config;
mod validation;

pub use crate::infra::http::hosts::config::{HostsConfig, HostsConfigError};
pub use crate::infra::http::hosts::validation::validate;
`}</Code>
              <p><code>authority</code>, <code>config</code> e <code>validation</code> ficam privados. Quem monta o router poderá importar <code>HostsConfig</code> e <code>validate</code> pelo módulo <code>hosts</code>.</p>
              <CodeExample language="rust" title="Exemplo de import — o router usa a política e o middleware">{`use crate::infra::http::hosts::{HostsConfig, validate};
`}</CodeExample>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/hosts/authority.rs</code>}>
              <p>O valor de <code>API_ALLOWED_HOSTS</code> guarda nomes ou IPs, como <code>localhost</code>. Já uma requisição pode trazer <code>Host: localhost:8000</code>. Precisamos de um tipo para cada formato, porque a porta conta ao comparar duas fontes da requisição.</p>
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
              <ol>
                <li><strong><code>Hostname</code> guarda o destino sem porta.</strong> O parser de <code>Authority</code> extrai o host. Exigir que essa parte seja igual à entrada garante que o valor não tenha sufixo de porta nem outros elementos. <code>Host::parse</code> representa separadamente nome DNS, IPv4 ou IPv6. Um ponto final em nome DNS é normalizado.</li>
                <li><strong><code>RequestAuthority</code> também guarda a porta.</strong> Depois de interpretar o host, <code>strip_prefix</code> recupera o que sobrou. Se houver sufixo, ele precisa começar com <code>:</code> e trazer só dígitos. A conversão para <code>u16</code> rejeita valores acima de <code>65535</code>.</li>
                <li><strong><code>matches</code> compara o mesmo destino.</strong> O hostname precisa coincidir. Para comparar portas, <code>self.port.or(default_port)</code> usa a explícita quando existe e só usa a padrão quando o esquema é conhecido. Os padrões são <code>80</code> para HTTP e <code>443</code> para HTTPS.</li>
              </ol>
              <CodeExample language="rust" title="Exemplo dentro do módulo hosts — quando a porta fica implícita">{`let header: RequestAuthority = "localhost:80".parse().unwrap();
let uri: RequestAuthority = "LOCALHOST".parse().unwrap();

assert!(header.matches(&uri, Some("http")));
assert!(!header.matches(&uri, Some("https")));
assert!("localhost:80".parse::<Hostname>().is_err());
`}</CodeExample>
            </Subchapter>
            <Glossary terms={["http", "fallible_conversion", "option"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Já sabemos interpretar o destino informado pela requisição. Agora vamos criar a lista permitida e usá-la numa camada que roda antes da rota.</p>
            <Subchapter title={<code>src/infra/http/hosts/config.rs</code>}>
              <p>Agora temos um tipo que sabe interpretar um hostname. Use-o para transformar a variável <code>API_ALLOWED_HOSTS</code> numa lista pronta para comparar com cada requisição.</p>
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
              <ol>
                <li>O padrão contém três destinos locais: <code>localhost</code>, <code>127.0.0.1</code> e <code>[::1]</code>. Um texto informado explicitamente gera uma nova lista com as entradas indicadas.</li>
                <li>Assim como em CORS, <code>split(',')</code> separa as entradas e <code>trim()</code> tira os espaços. O parser de <code>Hostname</code> faz a validação de cada valor. Ao falhar, <code>map_err</code> devolve um <code>HostsConfigError</code> com a entrada inválida.</li>
                <li><code>Arc&lt;[Hostname]&gt;</code> guarda a lista numa área compartilhada. Clonar <code>HostsConfig</code> cria outra referência à mesma lista, e o middleware pode receber esse estado sem copiar todos os hosts.</li>
              </ol>
              <CodeExample language="text" title="Exemplo de configuração — hostname simples e IPv6">{`API_ALLOWED_HOSTS=todo.example.com,[::1]
# localhost deixa de estar na lista, pois o valor explícito substitui o padrão.
# todo.example.com:8000 seria inválido aqui.
`}</CodeExample>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/hosts/validation.rs</code>}>
              <p>Antes de entregar uma requisição à rota, precisamos escolher um destino confiável entre as informações que vieram nela. A camada vai conferir os valores disponíveis e só então compará-los com a lista permitida.</p>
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
              <ol>
                <li><code>State(config)</code> extrai a configuração da camada. <code>request_authority</code> tenta ler duas fontes: o cabeçalho <code>Host</code> e a autoridade que pode vir na URI. <code>Ok(None)</code> significa fonte ausente. Um cabeçalho repetido, um valor ilegível ou uma autoridade inválida causam <code>InvalidHost</code>.</li>
                <li><code>resolve_authority</code> reúne as fontes. Quando as duas existem, elas precisam coincidir com a regra de <code>matches</code>. Um <code>Host</code> válido basta se a URI só tiver caminho. Se só houver autoridade na URI, o código aceita esse formato para HTTP/2 e HTTP/3.</li>
                <li>Depois da resolução, <code>contains(&amp;authority.hostname)</code> consulta a lista pelo hostname. Se ele estiver fora da lista, a variante <code>HostNotAllowed</code> vira <code>403</code>. Se a informação de destino for inválida ou conflitante, <code>InvalidHost</code> vira <code>400</code>. Nos casos aceitos, <code>next.run(request).await</code> passa a requisição para a próxima camada.</li>
              </ol>
              <CodeExample language="text" title="Exemplo de leitura — mesma lista, três resultados">{`Lista permitida: localhost, 127.0.0.1, [::1]

URI /tasks                    + Host: localhost:8000
=> a próxima camada recebe a requisição

URI /tasks                    + Host: todo.example.com
=> 403 host_not_allowed

URI http://localhost:8000/tasks + Host: 127.0.0.1:8000
=> 400 invalid_host (as duas fontes discordam)
`}</CodeExample>
              <p>A tela do exemplo começou em <code>http://localhost:5173</code>. Esse valor pertence a <code>Origin</code>. O <code>Host</code> da chamada aponta para a API, por exemplo <code>127.0.0.1:8000</code>. Cada módulo responde a uma pergunta diferente sobre a mesma requisição.</p>
            </Subchapter>
            <Glossary terms={["http", "arc", "fallible_conversion", "middleware", "state", "option", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Antes de levar a lista de destinos à configuração da aplicação, confira os hosts padrão e o que acontece quando alguém fornece uma lista própria.</p>
            <Subchapter title={<code>src/infra/http/hosts/mod.rs</code>}>
              <p>Para testar a lista fora de um servidor, registre o módulo de testes na versão completa de <code>hosts/mod.rs</code>.</p>
              <Code language="rust" path="src/infra/http/hosts/mod.rs" checkpoint>{`mod authority;
mod config;
mod validation;

pub use crate::infra::http::hosts::config::{HostsConfig, HostsConfigError};
pub use crate::infra::http::hosts::validation::validate;

#[cfg(test)]
mod tests;
`}</Code>
              <p>O <code>#[cfg(test)]</code> deixa os cenários acessíveis em <code>cargo test</code>. Por estarem dentro de <code>hosts</code>, eles conseguem importar <code>authority::Hostname</code> para montar os valores esperados.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/hosts/tests.rs</code>}>
              <p>Vamos conferir o conteúdo da lista em três situações: quando usamos os padrões, quando o usuário digita uma lista válida e quando alguma entrada deve impedir a inicialização.</p>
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
              <ol>
                <li>O primeiro teste monta os três endereços locais esperados como <code>Hostname</code> e compara a fatia fornecida por <code>config.hosts.as_ref()</code>.</li>
                <li>O segundo compara uma entrada em maiúsculas e um IPv6 expandido com seus valores normalizados. Ao comparar tipos em vez de texto bruto, o teste verifica os destinos que o middleware realmente verá.</li>
                <li>O último teste distingue lista vazia de lista com host inválido. Uma vírgula final deixa um item vazio após o <code>split</code>, e a lista inteira passa a ser inválida.</li>
              </ol>
              <CodeExample language="rust" title="Exemplo de asserção — colchetes fazem parte da forma aceita de IPv6">{`assert!("[::1]".parse::<HostsConfig>().is_ok());
assert!("::1".parse::<HostsConfig>().is_err());
assert!("[::1]:8000".parse::<HostsConfig>().is_err());
`}</CodeExample>
            </Subchapter>
            <Glossary terms={["tests", "http_tests", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Com os módulos de CORS, erros e hosts no lugar, prepare a leitura das variáveis do processo. A configuração vai reunir as políticas HTTP e definir valores compartilhados, como <code>BODY_TIMEOUT</code>.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <p>Separe o código que interpreta os valores de inicialização da infraestrutura HTTP. Na raiz do projeto, crie a pasta que vai reuni-lo.</p>
              <Code language="bash">{`mkdir -p src/config
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/config</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/main.rs</code>}>
              <p>A infraestrutura vai precisar de constantes e dos tipos de configuração. Registre <code>config</code> no binário, assim como você fez com <code>infra</code>.</p>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod config;
mod features;
mod infra;
mod shared;

fn main() {
    println!("Hello, world!");
}
`}</Code>
              <p>Ao adicionar <code>mod config;</code>, o compilador procura <code>src/config/mod.rs</code>. A execução de <code>main</code> ainda é a mesma. O uso de <code>AppConfig</code> entra quando ligarmos a inicialização ao binário.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/mod.rs</code>}>
              <p>Precisamos de uma entrada única para os tipos de configuração. Este módulo vai reunir leitura do ambiente, validação e os grupos entregues a cada parte do servidor.</p>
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
              <p><code>environment</code>, <code>app_config</code> e <code>error</code> são detalhes internos. <code>AppConfig</code> e <code>ConfigError</code> são reexportados. Entre os módulos públicos, <code>http</code> viabiliza o import de <code>BODY_TIMEOUT</code> em <code>response.rs</code> e <code>dotenv</code> permite que a inicialização abra o arquivo.</p>
              <CodeExample language="rust" title="Exemplo de import — ponto de entrada da configuração">{`use crate::config::{AppConfig, ConfigError};
`}</CodeExample>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>As políticas HTTP já têm seus tipos e testes. Agora leia e valide as entradas do processo antes de entregar essas configurações à aplicação.</p>
            <Subchapter title={<code>src/config/error.rs</code>}>
              <p>Se alguém digitar uma porta inválida ou esquecer o segredo JWT, a API deve apontar o valor que precisa ser corrigido antes de começar a atender. Defina um tipo para as falhas que os validadores vão devolver.</p>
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
              <ol>
                <li><code>#[derive(Error)]</code> usa os atributos <code>#[error(...)]</code> para gerar <code>Display</code> e implementar <code>std::error::Error</code>. Os textos indicam a variável e, quando possível, a forma esperada.</li>
                <li><code>#[source]</code> mantém a causa, como <code>AddrParseError</code>, para que ela possa ser consultada na cadeia de erros. Nesse caso a conversão é feita explicitamente com <code>map_err</code>.</li>
                <li><code>#[from]</code> registra tanto a causa quanto uma conversão <code>From</code>. Isso permite que <code>value.parse()?</code> converta um <code>CorsConfigError</code> em <code>ConfigError::Cors</code>.</li>
              </ol>
              <CodeExample language="rust" title="Exemplo de conversão — caminho que o ? usa para o erro de CORS">{`let source = CorsConfigError::EmptyOrigins;
let error = ConfigError::from(source);

assert!(matches!(error, ConfigError::Cors(_)));
`}</CodeExample>
            </Subchapter>
            <Subchapter title={<code>src/config/dotenv.rs</code>}>
              <p>Em desenvolvimento, é cômodo guardar as variáveis num arquivo <code>.env</code>. Vamos lê-lo em um mapa próprio. Assim, os valores ficam disponíveis para a configuração sem alterar o ambiente global do processo.</p>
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
              <ol>
                <li><code>fs::read</code> procura <code>.env</code> no diretório de execução. Um arquivo ausente retorna um mapa vazio. Uma falha de leitura, como falta de permissão, volta como <code>Err</code>. Um byte nulo é rejeitado antes de iniciar o parser.</li>
                <li><code>dotenvy::from_read_iter</code> lê as atribuições com a sintaxe de <code>.env</code>, incluindo comentários e valores entre aspas. <code>values.entry(key).or_insert(value)</code> guarda a primeira ocorrência da chave quando ela aparece duas vezes.</li>
                <li><code>redact_error</code> preserva os erros de I/O e converte erros de sintaxe em mensagens que evitam mostrar a entrada bruta. Isso importa porque o arquivo pode conter <code>JWT_SECRET</code>.</li>
              </ol>
              <CodeExample language="text" title="Exemplo de leitura — primeira ocorrência no .env">{`# Conteúdo ilustrativo de .env
DATABASE_PATH="dados/minha api.db"
DATABASE_PATH=outro.db

# Entrada guardada no mapa: DATABASE_PATH => dados/minha api.db
`}</CodeExample>
            </Subchapter>
            <Subchapter title={<code>src/config/environment.rs</code>}>
              <p>Em uma máquina de deploy, as configurações costumam chegar pelo ambiente do processo. Precisamos combinar essa fonte com o arquivo local e preservar a diferença entre um valor vazio e um valor ausente.</p>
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
              <ol>
                <li><code>Environment</code> guarda cada entrada como <code>Option&lt;String&gt;</code>. Ele ainda representa texto bruto. A conversão para endereço, caminho e políticas vem depois.</li>
                <li><code>env::var</code> dá prioridade ao ambiente. Se o valor existir, até <code>""</code> vira <code>Some</code>. Apenas <code>NotPresent</code> consulta o mapa de <code>.env</code>. <code>remove</code> já devolve o valor como <code>Option&lt;String&gt;</code>.</li>
                <li><code>NotUnicode</code> vira <code>ConfigError::NonUnicodeEnvironment</code> usando o nome da variável. Quando ambas as fontes não têm a chave, <code>None</code> segue para o validador. É lá que um padrão pode ser escolhido.</li>
              </ol>
              <CodeExample language="text" title="Exemplo de precedência — acompanhe DATABASE_PATH até Environment">{`processo: DATABASE_PATH=deploy.db
.env:     DATABASE_PATH=local.db
=> Some("deploy.db")

processo: chave ausente
.env:     DATABASE_PATH=local.db
=> Some("local.db")

processo: DATABASE_PATH=""
.env:     DATABASE_PATH=local.db
=> Some("") (o validador do banco vai rejeitar)
`}</CodeExample>
              <p>Nos testes, vamos preencher <code>Environment</code> diretamente. Assim podemos simular <code>Some</code> e <code>None</code> sem mudar variáveis que outros testes também poderiam ler.</p>
            </Subchapter>
            <Glossary terms={["environment_variables", "thiserror", "error_source", "option", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters[10]}>
            <p>As entradas já têm uma origem definida, mas ainda são texto. Passe cada valor ao validador que conhece seu formato e seu padrão.</p>
            <Subchapter title={<code>src/config/server.rs</code>}>
              <p>O valor de <code>API_BIND_ADDRESS</code> ainda é texto. O servidor precisa de um <code>SocketAddr</code>, que junta um IP a uma porta, antes de poder abrir o listener.</p>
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
              <ol>
                <li><code>as_deref()</code> empresta o conteúdo do <code>Option&lt;String&gt;</code> como <code>Option&lt;&amp;str&gt;</code>. <code>unwrap_or</code> escolhe <code>127.0.0.1:8000</code> só quando recebe <code>None</code>.</li>
                <li><code>parse()</code> produz o <code>SocketAddr</code> esperado pelo campo. Se a entrada for <code>localhost:8000</code> ou tiver uma porta maior que <code>65535</code>, <code>map_err</code> guarda a causa em <code>InvalidBindAddress</code>.</li>
                <li>As constantes têm outros papéis: <code>MAX_CONNECTIONS</code> limita conexões TCP, <code>HEADER_READ_TIMEOUT</code> limita a espera pelos cabeçalhos e <code>SHUTDOWN_TIMEOUT</code> limita o tempo dado às conexões para terminar no encerramento.</li>
              </ol>
              <CodeExample language="rust" title="Exemplo dentro de config — ausente é diferente de inválido">{`let server = ServerConfig::from_value(None).unwrap();
assert_eq!(server.bind_address.port(), 8000);

let server = ServerConfig::from_value(Some("[::1]:8001".into())).unwrap();
assert!(server.bind_address.is_ipv6());
assert!(ServerConfig::from_value(Some("localhost:8000".into())).is_err());
`}</CodeExample>
            </Subchapter>
            <Subchapter title={<code>src/config/database.rs</code>}>
              <p>A API vai abrir o SQLite na próxima aula. Aqui vamos decidir qual caminho ela deve usar e garantir que uma configuração vazia seja detectada antes de tentar abrir o banco.</p>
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
              <ol>
                <li><code>unwrap_or_else</code> cria a <code>String</code> <code>todo.db</code> só quando a entrada é ausente. Quando há texto, <code>trim().is_empty()</code> detecta um valor feito de espaços, sem alterar o caminho que será guardado.</li>
                <li>O código ainda não verifica se o arquivo existe nem se pode ser aberto. Um caminho relativo como <code>dados/todo.db</code> será interpretado a partir do diretório de execução. A próxima aula vai abrir o banco a partir desse valor.</li>
                <li><code>POOL_SIZE</code> limita a quantidade de conexões do conjunto reutilizável. <code>POOL_WAIT_TIMEOUT</code> limita a espera para adquirir uma conexão. <code>BUSY_TIMEOUT</code> atua dentro do SQLite quando uma operação encontra o banco bloqueado.</li>
              </ol>
              <CodeExample language="rust" title="Exemplo dentro de config — escolha e validação do caminho">{`assert_eq!(DatabaseConfig::from_value(None).unwrap().path, "todo.db");
assert_eq!(
    DatabaseConfig::from_value(Some(":memory:".into())).unwrap().path,
    ":memory:"
);
assert!(DatabaseConfig::from_value(Some("  ".into())).is_err());
`}</CodeExample>
            </Subchapter>
            <Subchapter title={<code>src/config/logging.rs</code>}>
              <p>Em desenvolvimento, eventos de nível <code>info</code> ajudam a acompanhar a API. Num ambiente mais silencioso, podemos querer só avisos e erros. Transforme o texto de <code>RUST_LOG</code> num filtro que a inicialização possa aplicar.</p>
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
              <ol>
                <li><code>EnvFilter::builder()</code> prepara o parser com uma diretiva padrão de nível <code>INFO</code>. <code>unwrap_or_default()</code> fornece texto vazio quando a entrada é ausente.</li>
                <li><code>.parse(...)</code> interpreta uma diretiva como <code>warn</code>. Com esse nível, eventos de <code>warn</code> e <code>error</code> podem aparecer. Uma expressão inválida vira <code>ConfigError::Logging</code> e interrompe a configuração.</li>
              </ol>
              <CodeExample language="text" title="Exemplo de entrada — trocar o nível sem editar Rust">{`RUST_LOG=warn
# Sem diretiva, o filtro usa info.
`}</CodeExample>
            </Subchapter>
            <Glossary terms={["environment_variables", "thiserror", "error_source", "result"]} />
          </Chapter>
          <Chapter {...chapters[11]}>
            <p>O router vai receber as políticas HTTP já validadas, junto com a chave usada na autenticação. Vamos montar esse grupo antes de juntá-lo aos outros.</p>
            <Subchapter title={<code>src/config/http.rs</code>}>
              <p>As políticas de origem e host já sabem interpretar texto. Agora reúna as duas na configuração HTTP e valide o valor que será usado para assinar tokens. Assim, o restante da aplicação recebe uma chave pronta para uso.</p>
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
              <ol>
                <li><strong>Políticas.</strong> Para origem e host, <code>None</code> escolhe o padrão e <code>Some(value)</code> chama o parser. Uma lista explícita inválida encerra a montagem. O <code>?</code> usa as conversões de <code>ConfigError</code> que já escrevemos.</li>
                <li><strong>Segredo.</strong> <code>ok_or</code> faz <code>None</code> virar <code>MissingJwtSecret</code>. O texto precisa ter 64 caracteres e todos precisam ser dígitos hexadecimais ASCII. O gerador do exemplo usa 32 bytes aleatórios, representados por dois dígitos cada. Neste projeto <code>as_bytes()</code> devolve os bytes do texto armazenado para a assinatura JWT. A verificação do formato por si só não mede a aleatoriedade do valor.</li>
                <li><strong>Diagnóstico.</strong> Ao formatar <code>HttpConfig</code> com <code>{'{:?}'}</code>, o <code>Debug</code> derivado chama a implementação manual de <code>JwtSecret</code>. Ela só escreve <code>JwtSecret([oculto])</code>. A chave fixa no fim do arquivo pertence aos testes, junto com o <code>Default</code> de <code>HttpConfig</code>.</li>
                <li><strong>Limites HTTP.</strong> <code>MAX_REQUESTS</code> é o total de requisições simultâneas. <code>BODY_SIZE_LIMIT</code> fixa o tamanho em 64 KiB e <code>BODY_TIMEOUT</code> fixa o prazo de leitura do corpo em 10 segundos. O servidor usa no erro a mesma constante que vai usar no middleware.</li>
              </ol>
              <CodeExample language="rust" title="Exemplo em teste — inspecione o Debug sem mostrar o segredo">{`let config = HttpConfig::default();
let diagnostic = format!("{:?}", config);

assert!(diagnostic.contains("JwtSecret([oculto])"));
assert!(!diagnostic.contains(TEST_JWT_SECRET));
`}</CodeExample>
            </Subchapter>
            <Glossary terms={["cors", "jwt", "newtype", "debug", "default"]} />
          </Chapter>
          <Chapter {...chapters[12]}>
            <p>Servidor, banco, HTTP e logs já sabem validar suas partes. Agora junte os quatro grupos numa entrada única para a inicialização.</p>
            <Subchapter title={<code>src/config/app_config.rs</code>}>
              <p>Quem inicia a API precisa de um único valor validado. Em vez de cada módulo consultar as variáveis do processo, vamos ler as entradas uma vez e entregar a cada parte sua configuração pronta.</p>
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
              <ol>
                <li><code>from_env</code> chama <code>Environment::read</code> com o mapa do arquivo. O resultado contém o texto escolhido em cada fonte. O primeiro <code>?</code> encerra a leitura se, por exemplo, alguma variável tiver texto inválido para Unicode.</li>
                <li><code>from_values</code> consome os campos e chama os validadores na ordem servidor, banco, HTTP e logs. Quando um grupo falha, <code>?</code> devolve o erro e os grupos seguintes deixam de ser construídos.</li>
                <li>Em caso de sucesso, <code>AppConfig</code> guarda os quatro grupos nomeados. Na inicialização, o endereço serve ao listener, o caminho serve ao SQLite e os outros grupos servem ao router e ao registro de eventos.</li>
              </ol>
              <CodeExample language="rust" title="Exemplo de uso — como o início da API vai carregar a configuração">{`let dotenv = config::dotenv::read()?;
let config = AppConfig::from_env(dotenv)?;

// Exemplos de valores já validados:
let address = config.server.bind_address;
let database_path = &config.database.path;
`}</CodeExample>
              <p>O exemplo pressupõe uma função que consegue devolver os erros de leitura e validação. Você poderá conferir a montagem no capítulo de testes. O <code>main.rs</code> ainda imprime <code>Hello, world!</code>.</p>
            </Subchapter>
            <Glossary terms={["result", "question_mark", "environment_variables"]} />
          </Chapter>
          <Chapter {...chapters[13]}>
            <p>A configuração já pode ser montada em memória. Documente as variáveis que a aplicação aceita e prepare o Git para manter o arquivo local fora do histórico.</p>
            <Subchapter title={<code>.gitignore</code>}>
              <p>A configuração local pode conter o segredo JWT. Atualize <code>.gitignore</code> antes de criar o arquivo real. Aproveite para ignorar os artefatos de compilação e os arquivos do banco local usado no curso.</p>
              <Code language="text" path=".gitignore" checkpoint>{`/target
/.env
/todo.db
/todo.db-journal
/todo.db-shm
/todo.db-wal
`}</Code>
              <p>A barra no começo de <code>/.env</code> aplica a regra ao arquivo na raiz. <code>todo.db</code> e seus arquivos auxiliares também ficam de fora quando são locais e ainda não estão rastreados.</p>
              <CodeExample language="bash" title="Exemplo no terminal — descubra qual regra ignora o arquivo">{`git check-ignore -v .env todo.db
`}</CodeExample>
              <p>Num checkout Git, a saída associa cada caminho à linha correspondente de <code>.gitignore</code>. Arquivos já rastreados continuam no Git mesmo quando uma regra é acrescentada.</p>
            </Subchapter>
            <Subchapter title={<code>.env.example</code>}>
              <p>O próximo passo de quem clonar o projeto será descobrir quais chaves pode configurar. Escreva um exemplo que documente as entradas sem guardar um segredo real.</p>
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
              <p>Os campos ativos ilustram os padrões da API. A linha do segredo fica comentada. Quando chegar à aula que inicia o servidor, você poderá copiar o modelo para <code>.env</code> e preencher <code>JWT_SECRET</code> com um valor gerado localmente.</p>
              <CodeExample language="text" title="Exemplo de configuração — mudar só a porta e o arquivo do banco">{`API_BIND_ADDRESS=127.0.0.1:8001
DATABASE_PATH=teste.db
`}</CodeExample>
              <p>Este recorte mostra duas substituições possíveis. O segredo continua obrigatório, e valores definidos no processo têm prioridade sobre os do arquivo.</p>
            </Subchapter>
            <Glossary terms={["environment_variables", "debug", "jwt"]} />
          </Chapter>
          <Chapter {...chapters[14]}>
            <p>Compare os valores padrão com configurações válidas e inválidas. Na aula do servidor você também vai testar se os valores ficam visíveis no comportamento do router.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <p>Os testes vão chamar os validadores a partir de entradas conhecidas. Crie a pasta deles na raiz do projeto com o comando a seguir.</p>
              <Code language="bash">{`mkdir -p src/config/tests
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/config/tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/mod.rs</code>}>
              <p>Os validadores já formam um <code>AppConfig</code>. Acrescente os testes ao módulo para exercitá-los com valores controlados, sem precisar subir um servidor.</p>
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
              <p>Na versão cumulativa, <code>#[cfg(test)] mod tests;</code> aponta para <code>src/config/tests/mod.rs</code>. Os módulos de configuração e as reexportações continuam na mesma ordem.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/tests/mod.rs</code>}>
              <p>Organize os cenários de montagem num arquivo próprio, <code>values.rs</code>, e declare-o na pasta de testes.</p>
              <Code language="rust" path="src/config/tests/mod.rs" checkpoint>{`mod values;
`}</Code>
              <p>A declaração <code>mod values;</code> já está dentro da árvore condicional de testes. Por isso os <code>#[test]</code> desse arquivo serão descobertos por <code>cargo test</code> sem declarar <code>cfg</code> outra vez.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/tests/values.rs</code>}>
              <p>Vamos verificar a diferença entre padrão, valor explícito e erro isolando a montagem da configuração. Os cenários passam um <code>Environment</code> direto ao código, sem disputar variáveis globais com os outros testes.</p>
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
              <ol>
                <li><strong>O preparo.</strong> <code>config_from</code> injeta uma chave válida de teste. A sintaxe <code>..Environment::default()</code> completa os campos que o cenário não precisa definir, deixando suas opções como <code>None</code>.</li>
                <li><strong>Ausente e presente.</strong> Os três primeiros testes comparam a porta e o caminho quando os campos não existem, quando ambos são sobrescritos e quando apenas um muda. Assim conferimos que cada padrão é independente.</li>
                <li><strong>Valores recusados.</strong> Testamos endereço ou caminho em branco, entrada com IP ou porta inválida e casos em que a chave falta ou tem formato errado. <code>matches!</code> confere a variante do erro sem exigir que o erro inteiro implemente <code>PartialEq</code>.</li>
              </ol>
              <CodeExample language="rust" title="Exemplo de asserção — valor presente e vazio falha">{`let result = config_from(None, Some(" \\t ".into()));
assert!(matches!(result, Err(ConfigError::EmptyDatabasePath)));
`}</CodeExample>
              <p>O <code>None</code> seleciona o endereço padrão. Já o segundo argumento contém apenas espaços e uma tabulação. Depois de <code>trim()</code>, sobra uma string vazia. Por isso o resultado é <code>Err</code>, em vez de abrir <code>todo.db</code>.</p>
            </Subchapter>
            <Glossary terms={["tests", "result", "environment_variables"]} />
          </Chapter>
          <Chapter {...chapters[15]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>A suíte cumulativa deve somar 89 testes aprovados. Essa soma inclui as features de usuário, listas e tarefas que você já testou. Para observar só as seis conversões de configuração, use um filtro pelo caminho do módulo.</p>
            <CodeExample language="bash" title="Exemplo de comando — execute na raiz do projeto">{`cargo test config::tests::values
`}</CodeExample>
            <p>O filtro corresponde a nomes como <code>config::tests::values::uses_defaults_when_variables_are_absent</code>. A saída dessa execução deve mostrar seis testes aprovados.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[16]}>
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
            <p>Em <code>src/infra/http/</code> ficam as políticas e a conversão de falhas das requisições. Em <code>src/config/</code> ficam a leitura das entradas e a montagem dos valores usados para iniciar o processo. Por exemplo, <code>cors/config.rs</code> sabe ler uma lista de origens, e <code>config/http.rs</code> sabe escolher de onde essa lista vem.</p>
          </Chapter>
          <Chapter {...chapters[17]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
