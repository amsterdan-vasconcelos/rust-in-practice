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
  "Expor signup, signin, refresh e signout",
  "Executar o servidor local e obter um par de tokens"
]

const chapters = [
  { id: "declare-as-dependencias-desta-etapa", title: "1. Declare as dependências desta etapa" },
  { id: "declare-os-modulos", title: "2. Declare os módulos HTTP da conta" },
  { id: "monte-o-estado-e-os-dtos", title: "3. Monte o estado e os DTOs" },
  { id: "cadastre-e-autentique-contas-pelo-http", title: "4. Cadastre e autentique contas pelo HTTP" },
  { id: "renove-a-sessao-e-encerre-o-acesso", title: "5. Renove a sessão e encerre o acesso" },
  { id: "monte-o-router-e-o-contrato-openapi", title: "6. Monte o router e o contrato OpenAPI" },
  { id: "crie-os-caminhos-desta-etapa", title: "7. Crie a pasta de inicialização" },
  { id: "ligue-a-inicializacao-ao-binario", title: "8. Ligue a inicialização ao binário" },
  { id: "comprove-que-a-configuracao-chega-ao-router", title: "9. Comprove que a configuração chega ao router" },
  { id: "prepare-os-testes-do-router", title: "10. Prepare a pasta e os módulos de teste do router" },
  { id: "teste-cadastro-e-login-pelo-router", title: "11. Teste cadastro e login pelo router" },
  { id: "teste-o-login-pelo-router", title: "12. Teste o login pelo router" },
  { id: "cadastre-uma-conta-no-servidor-local", title: "13. Cadastre uma conta no servidor local" },
  { id: "confira-a-etapa-antes-de-continuar", title: "14. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "15. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "16. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("auth-http")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Você já pode montar um servidor com as rotas de conta. Vamos conectar os serviços, escrever os DTOs HTTP e ligar tudo ao processo que lê a configuração e abre o SQLite.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Da entrada HTTP à conta ou à sessão</p>
            <ol class="grid gap-1">
              <li>Converta dados da requisição em comandos.</li>
              <li>Separe respostas de conta e respostas que carregam tokens.</li>
              <li>Monte o router, inicialize o binário e confirme o contrato.</li>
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
tempfile = "3.27.0"
tokio = { version = "1.54.1", features = ["test-util"] }
`}</Code>
            </Subchapter>
            <p><code>utoipa-axum</code> registra rotas com seus metadados OpenAPI. Vamos juntar o caminho que o Axum atende e as informações que descrevem o corpo e o status dessa resposta.</p>
            <Glossary terms={["cargo", "cargo_features"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>A feature de usuários já converte os erros de sessão. Declare os arquivos dos DTOs e dos handlers que vamos implementar.</p>
            <Subchapter title={<code>src/features/user/infra/http/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>error</code>, <code>refresh</code>, <code>signin</code>, <code>signout</code>, <code>signup</code>, <code>token_response</code>, <code>user_response</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/http/mod.rs">{`mod error;
mod refresh;
mod signin;
mod signout;
mod signup;
mod token_response;
mod user_response;

`}</Code>
              <p>Declare os arquivos que recebem as entradas e montam as respostas da feature. O módulo <code>routes</code> entra depois dos handlers.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>Os serviços já existem. Coloque-os no estado compartilhado, junto com as sessões. Prepare os tipos de resposta e os erros da feature para que os handlers usem formas consistentes de devolver dados.</p>
            <Subchapter title={<code>src/app_state.rs</code>}>
              <p>Os handlers vão acessar serviços já montados. Reúna as dependências no estado que o Axum entrega às rotas.</p>
              <Code language="rust" path="src/app_state.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::{
    list::infra::services::ListServices,
    task::infra::services::TaskServices,
    user::infra::{jwt::JwtIssuer, services::UserServices, sessions::Sessions},
};
use std::sync::Arc;

#[derive(Clone)]
pub struct AppState {
    pub lists: Arc<ListServices>,
    pub tasks: Arc<TaskServices>,
    pub users: Arc<UserServices>,
    pub sessions: Arc<Sessions>,
}

impl AppState {
    pub fn new(pool: SqlitePool, jwt: JwtIssuer) -> Self {
        Self {
            lists: Arc::new(ListServices::new(pool.clone())),
            tasks: Arc::new(TaskServices::new(pool.clone())),
            users: Arc::new(UserServices::new(pool.clone())),
            sessions: Arc::new(Sessions::new(pool, jwt)),
        }
    }
}
`}</Code>
              <p>O estado guarda serviços e sessões em Arc. Clonar AppState para um handler mantém os mesmos serviços disponíveis e não recria a base de dados.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/http/user_response.rs</code>}>
              <p>O JSON da API precisa ter um formato conhecido pelos clientes. Projete uma resposta com os campos públicos e a conversão a partir dos tipos usados internamente.</p>
              <Code language="rust" path="src/features/user/infra/http/user_response.rs" checkpoint>{`use serde::Serialize;

use crate::features::user::domain::user::User;

#[derive(Serialize, utoipa::ToSchema)]
pub struct UserResponse {
    #[schema(format = "uuid")]
    id: String,
    #[schema(max_length = 100)]
    name: String,
    #[schema(max_length = 254)]
    email: String,
}

impl From<User> for UserResponse {
    fn from(user: User) -> Self {
        Self {
            id: user.id.to_string(),
            name: user.name.into_inner(),
            email: user.email.into_inner(),
        }
    }
}
`}</Code>
              <p>O DTO de saída seleciona ID, nome e e-mail para serialização. Nenhum campo de credencial participa da resposta.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/http/token_response.rs</code>}>
              <p>O JSON da API precisa ter um formato conhecido pelos clientes. Projete uma resposta com os campos públicos e a conversão a partir dos tipos usados internamente.</p>
              <Code language="rust" path="src/features/user/infra/http/token_response.rs" checkpoint>{`use axum::{Json, http::header::CACHE_CONTROL, response::IntoResponse};
use serde::Serialize;

use crate::features::user::infra::sessions::SessionTokens;

#[derive(Serialize, utoipa::ToSchema)]
pub struct TokenResponse {
    access_token: String,
    refresh_token: String,
    token_type: &'static str,
    expires_in: u64,
    refresh_expires_in: u64,
}

impl TokenResponse {
    pub fn from_tokens(tokens: SessionTokens) -> impl IntoResponse {
        (
            [(CACHE_CONTROL, "no-store")],
            Json(Self {
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token,
                token_type: "Bearer",
                expires_in: tokens.expires_in,
                refresh_expires_in: tokens.refresh_expires_in,
            }),
        )
    }
}
`}</Code>
              <p>A resposta expõe o par de credenciais e os prazos calculados pela sessão. Assim o cliente pode saber quando renovar o acesso.</p>
            </Subchapter>
            <CodeExample language="text" title="O que se torna público em cada DTO">{`Resposta de cadastro → campos públicos da conta
Resposta de login    → tokens para a sessão
Hash da senha        → permanece no domínio e na persistência
`}</CodeExample>
            <p>O DTO decide quais campos podem sair no JSON. Ele é a fronteira entre a estrutura em memória e o contrato HTTP.</p>
            <Glossary terms={["state", "arc", "dto", "into_response", "openapi"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>O DTO recebe texto do cliente. Converta para tipos validados antes de pedir o cadastro ou a verificação da senha. Uma vez reconhecida a conta, o login abre a sessão.</p>
            <Subchapter title={<code>src/features/user/infra/http/signup.rs</code>}>
              <p>A rota de cadastro recebe campos em JSON. Ela deve convertê-los para o domínio e expor somente os campos públicos do usuário criado.</p>
              <Code language="rust" path="src/features/user/infra/http/signup.rs" checkpoint>{`use axum::{Json, extract::State, http::StatusCode};
use serde::Deserialize;

use crate::{
    app_state::AppState,
    features::user::{
        app::usecases::sign_up::SignUpCommand,
        domain::{user_email::UserEmail, user_name::UserName, user_password::UserPassword},
        infra::http::user_response::UserResponse,
    },
    infra::http::{
        error::{ApiError, ErrorResponse},
        json::{ApiJson, IntoCommand},
    },
};

#[derive(Deserialize, utoipa::ToSchema)]
#[serde(deny_unknown_fields)]
pub struct SignupRequest {
    #[schema(max_length = 100)]
    name: String,
    #[schema(max_length = 254)]
    email: String,
    #[schema(write_only, min_length = 8, max_length = 128)]
    password: String,
}

impl IntoCommand for SignupRequest {
    type Command = SignUpCommand;

    fn into_command(self) -> Result<SignUpCommand, ApiError> {
        Ok(SignUpCommand {
            name: UserName::try_from(self.name)?,
            email: UserEmail::try_from(self.email)?,
            password: UserPassword::try_from(self.password)?,
        })
    }
}

#[utoipa::path(
    post,
    path = "/signup",
    operation_id = "signup",
    tag = "users",
    request_body = SignupRequest,
    responses(
        (status = 201, description = "Usuário criado", body = UserResponse),
        (status = 400, description = "Entrada, host ou JSON inválido", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 408, description = "Prazo de recebimento do corpo excedido", body = ErrorResponse),
        (status = 409, description = "Email já cadastrado", body = ErrorResponse),
        (status = 413, description = "Corpo JSON acima de 64 KiB", body = ErrorResponse),
        (status = 415, description = "Content-Type incompatível", body = ErrorResponse),
        (status = 422, description = "JSON incompatível com o formato esperado", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
        (status = 500, description = "Erro interno", body = ErrorResponse),
    )
)]
pub async fn signup(
    State(state): State<AppState>,
    ApiJson(command): ApiJson<SignupRequest>,
) -> Result<(StatusCode, Json<UserResponse>), ApiError> {
    let user = state.users.sign_up.execute(command).await?;

    Ok((StatusCode::CREATED, Json(user.into())))
}
`}</Code>
              <p>O DTO lê campos do JSON e converte em valores de domínio com TryFrom. O handler chama SignUp e retorna 201 com a representação pública da conta.</p>
            </Subchapter>
            <CodeExample language="text" title="Um cadastro percorre quatro decisões">{`JSON válido → campos com tipos do domínio → SignUp → HTTP 201
E-mail já cadastrado → falha de unicidade → HTTP 409
`}</CodeExample>
            <p>O handler adapta cada resultado. O caso de uso lida com a conta, e os tipos HTTP só entram ao interpretar a requisição ou montar a resposta.</p>
            <Subchapter title={<code>src/features/user/infra/http/signin.rs</code>}>
              <p>A rota de login recebe as credenciais. Quando o caso de uso aceita a senha, ela inicia a sessão e devolve os tokens.</p>
              <Code language="rust" path="src/features/user/infra/http/signin.rs" checkpoint>{`use axum::{extract::State, response::IntoResponse};
use serde::Deserialize;

use crate::{
    app_state::AppState,
    features::user::{
        app::usecases::sign_in::SignInCommand,
        domain::{user_email::UserEmail, user_password::UserPassword},
        infra::http::token_response::TokenResponse,
    },
    infra::http::{
        error::{ApiError, ErrorResponse},
        json::{ApiJson, IntoCommand},
    },
};

#[derive(Deserialize, utoipa::ToSchema)]
#[serde(deny_unknown_fields)]
pub struct SigninRequest {
    #[schema(max_length = 254)]
    email: String,
    #[schema(write_only, min_length = 8, max_length = 128)]
    password: String,
}

impl IntoCommand for SigninRequest {
    type Command = SignInCommand;

    fn into_command(self) -> Result<SignInCommand, ApiError> {
        Ok(SignInCommand {
            email: UserEmail::try_from(self.email)?,
            password: UserPassword::try_from(self.password)?,
        })
    }
}

#[utoipa::path(
    post,
    path = "/signin",
    operation_id = "signin",
    tag = "users",
    request_body = SigninRequest,
    responses(
        (status = 200, description = "Tokens de acesso e renovação emitidos", body = TokenResponse),
        (status = 400, description = "Entrada, host ou JSON inválido", body = ErrorResponse),
        (status = 401, description = "Email ou senha inválidos", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 408, description = "Prazo de recebimento do corpo excedido", body = ErrorResponse),
        (status = 413, description = "Corpo JSON acima de 64 KiB", body = ErrorResponse),
        (status = 415, description = "Content-Type incompatível", body = ErrorResponse),
        (status = 422, description = "JSON incompatível com o formato esperado", body = ErrorResponse),
        (status = 500, description = "Erro interno", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
    )
)]
pub async fn signin(
    State(state): State<AppState>,
    ApiJson(command): ApiJson<SigninRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let user_id = state.users.sign_in.execute(command).await?;

    let tokens = state.sessions.start(user_id).await?;

    Ok(TokenResponse::from_tokens(tokens))
}
`}</Code>
              <p>O DTO vira SignInCommand. O caso de uso verifica e devolve o ID, e o handler pede a Sessions que abra a sessão e gere as credenciais.</p>
            </Subchapter>
            <Glossary terms={["dto", "extractors", "jwt", "argon2id"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Use o refresh token recebido no corpo para renovar. No logout, use a sessão que o middleware verificou. Monte então os grupos de rotas da feature.</p>
            <Subchapter title={<code>src/features/user/infra/http/refresh.rs</code>}>
              <p>Na renovação, o cliente apresenta o refresh token. O handler usa esse valor para pedir a rotação e devolver os novos tokens.</p>
              <Code language="rust" path="src/features/user/infra/http/refresh.rs" checkpoint>{`use axum::{extract::State, response::IntoResponse};
use serde::Deserialize;

use crate::{
    app_state::AppState,
    features::user::infra::http::token_response::TokenResponse,
    infra::http::{
        error::{ApiError, ErrorResponse},
        json::{ApiJson, IntoCommand},
    },
};

#[derive(Deserialize, utoipa::ToSchema)]
#[serde(deny_unknown_fields)]
pub struct RefreshRequest {
    #[schema(write_only, min_length = 64, max_length = 64)]
    refresh_token: String,
}

impl IntoCommand for RefreshRequest {
    type Command = String;

    fn into_command(self) -> Result<Self::Command, ApiError> {
        Ok(self.refresh_token)
    }
}

#[utoipa::path(
    post,
    path = "/refresh",
    operation_id = "refresh",
    tag = "users",
    request_body = RefreshRequest,
    responses(
        (status = 200, description = "Novos tokens de acesso e renovação", body = TokenResponse),
        (status = 400, description = "Host inválido ou JSON malformado", body = ErrorResponse),
        (status = 401, description = "Refresh token inválido, expirado ou já utilizado", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 408, description = "Prazo de recebimento do corpo excedido", body = ErrorResponse),
        (status = 413, description = "Corpo JSON acima de 64 KiB", body = ErrorResponse),
        (status = 415, description = "Content-Type incompatível", body = ErrorResponse),
        (status = 422, description = "JSON incompatível com o formato esperado", body = ErrorResponse),
        (status = 500, description = "Erro interno", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
    )
)]
pub async fn refresh(
    State(state): State<AppState>,
    ApiJson(refresh_token): ApiJson<RefreshRequest>,
) -> Result<impl IntoResponse, ApiError> {
    let tokens = state
        .sessions
        .refresh(&refresh_token)
        .await?
        .ok_or_else(|| ApiError::Unauthorized("refresh token inválido ou expirado".to_string()))?;

    Ok(TokenResponse::from_tokens(tokens))
}
`}</Code>
              <p>A entrada carrega só a credencial de renovação. Sessions compara o hash e tenta a troca. Sem resultado, o handler devolve 401.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/http/signout.rs</code>}>
              <p>No logout, use a identidade que a autenticação já verificou para encerrar a sessão da requisição.</p>
              <Code language="rust" path="src/features/user/infra/http/signout.rs" checkpoint>{`use axum::{Extension, extract::State, http::StatusCode};

use crate::{
    app_state::AppState,
    features::user::infra::jwt::VerifiedToken,
    infra::http::error::{ApiError, ErrorResponse},
};

#[utoipa::path(
    post,
    path = "/signout",
    operation_id = "signout",
    tag = "users",
    responses(
        (status = 204, description = "Sessão encerrada"),
        (status = 400, description = "Host inválido", body = ErrorResponse),
        (status = 403, description = "Host não permitido", body = ErrorResponse),
        (status = 500, description = "Erro de persistência", body = ErrorResponse),
        (status = 503, description = "API sobrecarregada ou banco temporariamente ocupado", body = ErrorResponse),
    )
)]
pub async fn signout(
    State(state): State<AppState>,
    Extension(token): Extension<VerifiedToken>,
) -> Result<StatusCode, ApiError> {
    state.sessions.signout(token).await?;
    Ok(StatusCode::NO_CONTENT)
}
`}</Code>
              <p>O token verificado chega como extensão. O handler usa o ID da sessão para encerrá-la e devolve 204, sem corpo.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/http/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>error</code>, <code>refresh</code>, <code>signin</code>, <code>signout</code>, <code>signup</code>, <code>token_response</code>, <code>user_response</code>, <code>routes</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/http/mod.rs" checkpoint>{`mod error;
mod refresh;
mod signin;
mod signout;
mod signup;
mod token_response;
mod user_response;

pub mod routes;
`}</Code>
              <p>Substitua o arquivo pela versão cumulativa com <code>routes</code>, mantendo as declarações dos handlers.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/http/routes.rs</code>}>
              <p>Agrupe as rotas da feature antes de ligá-las ao router principal. A associação entre método, caminho e handler ficará explícita neste ponto.</p>
              <Code language="rust" path="src/features/user/infra/http/routes.rs" checkpoint>{`use utoipa_axum::{router::OpenApiRouter, routes};

use crate::{
    app_state::AppState,
    features::user::infra::http::{refresh, signin, signout, signup},
};

pub fn router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new()
        .routes(routes!(signup::signup))
        .routes(routes!(signin::signin))
        .routes(routes!(refresh::refresh))
}

pub fn protected_router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new().routes(routes!(signout::signout))
}
`}</Code>
              <p>Agrupe os handlers declarados na feature. A macro routes registra a operação na rota e inclui sua descrição no OpenAPI.</p>
            </Subchapter>
            <CodeExample language="text" title="O que é necessário em cada etapa da sessão">{`Renovar → refresh token
Encerrar → identidade verificada de uma sessão
Próximas chamadas da sessão encerrada → credencial recusada
`}</CodeExample>
            <p>O primeiro handler tenta trocar os tokens da sessão. O segundo encerra a própria sessão associada à requisição.</p>
            <Glossary terms={["dto", "extractors", "refresh_token", "router"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>As rotas da conta estão prontas. Separe cadastro, login e renovação do logout protegido. Monte as camadas de HTTP e exporte o contrato a partir do mesmo router. Na raiz do projeto, crie a pasta que vai receber o router.</p>
            <Code language="bash">{`mkdir -p src/app
`}</Code>
            <p>No PowerShell, use <code>New-Item -ItemType Directory -Force src/app</code>.</p>
            <Subchapter title={<code>src/app/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>router</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/mod.rs">{`pub mod router;
`}</Code>
              <p>Declare o router da aplicação. Os testes entram depois da montagem.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/router.rs</code>}>
              <p>O router junta as rotas e as camadas que cada grupo usa. Acompanhe de onde vem o estado e em que ponto uma rota passa a exigir autenticação.</p>
              <Code language="rust" path="src/app/router.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::{
    app_state::AppState,
    config::http::{BODY_SIZE_LIMIT, BODY_TIMEOUT, HttpConfig},
    features::user::infra::{http::routes as user_routes, jwt::JwtIssuer},
    infra::http::{
        authentication::require_user,
        concurrency::{self, RequestLimit},
        fallback, hosts, trace,
    },
};
use axum::{Extension, Json, Router, extract::DefaultBodyLimit, middleware, routing::get};
use tower::ServiceBuilder;
use tower_http::timeout::RequestBodyDeadlineLayer;

use utoipa::openapi::{
    Content, Ref,
    response::ResponseBuilder,
    security::{HttpAuthScheme, HttpBuilder, SecurityRequirement, SecurityScheme},
};
use utoipa_axum::router::OpenApiRouter;

pub fn build_app(pool: SqlitePool, config: HttpConfig) -> Router {
    let jwt = JwtIssuer::new(config.jwt_secret.as_bytes());

    let state = AppState::new(pool, jwt);
    let (app, openapi): (Router, _) = documented_router()
        .layer(Extension(state.sessions.clone()))
        .with_state(state)
        .split_for_parts();

    // ServiceBuilder segue a ordem de entrada. A resposta percorre o caminho inverso.
    let middleware = ServiceBuilder::new()
        .layer(trace::layer())
        .layer(middleware::from_fn_with_state(
            config.hosts,
            hosts::validate,
        ))
        .layer(config.cors.into_layer())
        .layer(middleware::from_fn_with_state(
            RequestLimit::default(),
            concurrency::limit,
        ))
        .layer(RequestBodyDeadlineLayer::new(BODY_TIMEOUT))
        .layer(DefaultBodyLimit::max(BODY_SIZE_LIMIT));

    app.route(
        "/openapi.json",
        get(move || {
            let openapi = openapi.clone();
            async move { Json(openapi) }
        }),
    )
    .fallback(fallback::not_found)
    .method_not_allowed_fallback(fallback::method_not_allowed)
    .layer(middleware)
}

pub fn documented_router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new()
        .route("/health", get(health))
        .merge(user_routes::router())
        .merge(protected_routes())
}

fn protected_routes() -> OpenApiRouter<AppState> {
    let mut router = user_routes::protected_router();
    let document = router.get_openapi_mut();

    document
        .components
        .get_or_insert_with(Default::default)
        .add_security_scheme(
            "bearer_auth",
            SecurityScheme::Http(
                HttpBuilder::new()
                    .scheme(HttpAuthScheme::Bearer)
                    .bearer_format("JWT")
                    .build(),
            ),
        );

    let unauthorized = ResponseBuilder::new()
        .description("Token de acesso ausente, inválido ou revogado")
        .content(
            "application/json",
            Content::new(Some(Ref::from_schema_name("ErrorResponse"))),
        )
        .build();

    for path in document.paths.paths.values_mut() {
        for operation in [
            &mut path.get,
            &mut path.post,
            &mut path.put,
            &mut path.delete,
        ]
        .into_iter()
        .flatten()
        {
            operation.security = Some(vec![SecurityRequirement::new(
                "bearer_auth",
                [] as [&str; 0],
            )]);
            operation
                .responses
                .responses
                .insert("401".to_string(), unauthorized.clone().into());
        }
    }

    router.route_layer(middleware::from_fn(require_user))
}

async fn health() -> &'static str {
    "API funcionando"
}
`}</Code>
              <p>O router une rotas públicas e protegidas e aplica require_user só no grupo protegido. ServiceBuilder compõe trace, host, CORS, controle de carga, prazo e tamanho do corpo. As rotas e suas anotações também formam o documento OpenAPI.</p>
            </Subchapter>
            <Subchapter title={<code>src/openapi.rs</code>}>
              <p>O cliente precisa consultar a estrutura pública da API. Reúna rotas e esquemas num documento que possa ser servido pelo HTTP ou exportado.</p>
              <Code language="rust" path="src/openapi.rs" checkpoint>{`use std::{ffi::OsString, fs, io, path::Path, process::ExitCode};

use thiserror::Error;

use crate::app::router::documented_router;

#[derive(Debug, Error)]
enum ExportError {
    #[error("não foi possível serializar o OpenAPI: {0}")]
    Serialize(#[from] serde_json::Error),

    #[error("não foi possível escrever o arquivo: {0}")]
    Write(#[from] io::Error),
}

pub fn run(mut arguments: impl Iterator<Item = OsString>) -> ExitCode {
    let (Some(path), None) = (arguments.next(), arguments.next()) else {
        eprintln!("uso: todo-api export-openapi <arquivo>");
        return ExitCode::FAILURE;
    };
    let path = Path::new(&path);

    match export(path) {
        Ok(()) => {
            println!("OpenAPI exportado para {}", path.display());
            ExitCode::SUCCESS
        }
        Err(error) => {
            eprintln!("falha ao exportar para {}: {error}", path.display());
            ExitCode::FAILURE
        }
    }
}

fn export(path: &Path) -> Result<(), ExportError> {
    // A mesma composição usada pelo servidor, sem construir estado ou banco.
    let (_, document) = documented_router().split_for_parts();
    let json = document.to_pretty_json()?;
    fs::write(path, format!("{json}\\n"))?;
    Ok(())
}
`}</Code>
              <p>O comando recebe o nome de um arquivo, produz o mesmo documento do router e salva o JSON. O modo de exportação pode rodar antes da configuração e do banco.</p>
            </Subchapter>
            <CodeExample language="text" title="O caminho até uma rota protegida">{`Requisição → políticas do router → verificação da sessão nas rotas protegidas → handler
`}</CodeExample>
            <p>Registrar a rota define a URL e o método. A camada de autenticação é montada sobre o grupo que precisa de uma identidade.</p>
            <Glossary terms={["middleware", "router", "state", "openapi"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>O router está pronto. Na raiz do projeto, crie a pasta que vai receber o código que abre o banco e inicia o servidor.</p>
            <Code language="bash">{`mkdir -p src/startup
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Agora que o router existe, monte a sequência de inicialização. Prepare primeiro os erros e a função que abre o banco e a porta. Depois, atualize a função main para chamar o código pronto.</p>
            <Subchapter title={<code>src/startup/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>error</code>, <code>run</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/startup/mod.rs" checkpoint>{`mod error;
mod run;

pub use crate::startup::error::StartupError;
pub use crate::startup::run::run;
`}</Code>
              <p>Declare os módulos de inicialização na pasta recém-criada. A função <code>run</code> usará o router que já está pronto.</p>
            </Subchapter>
            <Subchapter title={<code>src/startup/error.rs</code>}>
              <p>Várias etapas da inicialização podem falhar. Dê a cada uma um erro que ajude a localizar o problema sem perder a causa.</p>
              <Code language="rust" path="src/startup/error.rs" checkpoint>{`use std::{error::Error as StdError, io, net::SocketAddr};

use thiserror::Error;

use crate::{
    config::ConfigError,
    infra::{database::sqlite::DatabaseError, http::server::ServerError},
};

#[derive(Debug, Error)]
pub enum StartupError {
    #[error("não foi possível carregar o arquivo .env")]
    Dotenv(#[source] io::Error),

    #[error("não foi possível configurar os logs; verifique RUST_LOG")]
    Logging(#[source] Box<dyn StdError + Send + Sync>),

    #[error("não foi possível carregar a configuração da API")]
    Config(#[from] ConfigError),

    #[error("não foi possível inicializar o runtime Tokio")]
    Runtime(#[source] io::Error),

    #[error("não foi possível registrar os sinais de encerramento")]
    ShutdownSignal(#[source] io::Error),

    #[error("não foi possível inicializar o banco em {path}")]
    Database {
        path: String,
        #[source]
        source: DatabaseError,
    },

    #[error("não foi possível abrir {address}, definido em API_BIND_ADDRESS")]
    Bind {
        address: SocketAddr,
        #[source]
        source: io::Error,
    },

    #[error("não foi possível obter o endereço do servidor")]
    LocalAddress(#[source] io::Error),

    #[error(transparent)]
    Server(#[from] ServerError),
}

impl StartupError {
    pub fn report(&self) -> String {
        let mut message = format!("não foi possível executar a API:\\n  {self}");
        let mut cause = self.source();

        while let Some(error) = cause {
            message.push_str("\\n  causado por: ");
            message.push_str(&error.to_string());
            cause = error.source();
        }

        message
    }
}
`}</Code>
              <p>Converta erros da dependência em erros desta camada. Observe a variante escolhida no match e o que fica disponível na causa, no status ou na mensagem de saída.</p>
            </Subchapter>
            <Subchapter title={<code>src/startup/run.rs</code>}>
              <p>A API precisa validar a configuração antes de abrir os recursos do processo. Monte logs, runtime, banco e servidor na ordem em que passam a ser usados.</p>
              <Code language="rust" path="src/startup/run.rs" checkpoint>{`use tokio::{net::TcpListener, runtime::Builder};

use crate::{
    app::router::build_app,
    config::{self, AppConfig},
    infra::{
        self,
        http::server::{self, ServerError},
    },
    startup::StartupError,
};

pub fn run() -> Result<(), StartupError> {
    let dotenv = config::dotenv::read().map_err(StartupError::Dotenv)?;
    let config = AppConfig::from_env(dotenv)?;
    infra::telemetry::init(config.logging.filter).map_err(StartupError::Logging)?;

    let runtime = Builder::new_multi_thread()
        .enable_all()
        .build()
        .map_err(StartupError::Runtime)?;

    let result = runtime.block_on(serve(config.server, config.database, config.http));
    if matches!(
        &result,
        Err(StartupError::Server(ServerError::ShutdownTimeout))
    ) {
        // Não espera por tarefas remanescentes após esgotar o prazo de encerramento.
        runtime.shutdown_background();
    }
    result
}

async fn serve(
    server: config::server::ServerConfig,
    database: config::database::DatabaseConfig,
    http: config::http::HttpConfig,
) -> Result<(), StartupError> {
    let pool = infra::database::sqlite::open_database(&database.path)
        .await
        .map_err(|source| StartupError::Database {
            path: database.path,
            source,
        })?;
    let app = build_app(pool, http);
    let shutdown = infra::shutdown::signal().map_err(StartupError::ShutdownSignal)?;

    let listener = TcpListener::bind(server.bind_address)
        .await
        .map_err(|source| StartupError::Bind {
            address: server.bind_address,
            source,
        })?;
    let address = listener.local_addr().map_err(StartupError::LocalAddress)?;
    tracing::info!(%address, "API iniciada");

    server::serve(listener, app, shutdown).await?;

    tracing::info!("API encerrada");
    Ok(())
}
`}</Code>
              <p>Leia a configuração e inicialize os logs antes de criar o runtime. Dentro do bloco assíncrono, abra o banco, aplique as migrações e monte o router. O listener só abre quando essa preparação termina. Ao encerrar, o servidor para de aceitar conexões e o runtime aguarda as tarefas pelo tempo disponível.</p>
            </Subchapter>
            <Subchapter title={<code>src/main.rs</code>}>
              <p>O arquivo liga a raiz do binário aos módulos que o Cargo precisa carregar. Confira o que é declarado e o que roda quando o processo entra em <code>main</code>.</p>
              <Code language="rust" path="src/main.rs" checkpoint>{`mod app;
mod app_state;
mod config;
mod features;
mod infra;
mod openapi;
mod shared;
mod startup;

use std::{ffi::OsStr, process::ExitCode};

fn main() -> ExitCode {
    let mut arguments = std::env::args_os().skip(1);
    match arguments.next().as_deref() {
        None => {}
        Some(command) if command == OsStr::new("export-openapi") => {
            return openapi::run(arguments);
        }
        Some(_) => {
            eprintln!("argumento desconhecido\\nuso: todo-api [export-openapi <arquivo>]");
            return ExitCode::FAILURE;
        }
    }

    match startup::run() {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("{}", error.report());
            ExitCode::FAILURE
        }
    }
}
`}</Code>
              <p>A função main separa export-openapi do modo servidor, chama o ponto de entrada correspondente e devolve um código de saída. Se a inicialização falhar, imprime a cadeia de causas em vez de deixar o processo entrar em panic.</p>
            </Subchapter>
            <CodeExample language="text" title="Ordem da montagem do processo">{`ler configuração → iniciar logs → criar runtime → abrir banco → montar router → servir
`}</CodeExample>
            <p>O processo precisa de uma configuração válida para chegar à abertura do banco e do listener. As mensagens de inicialização ajudam a localizar a etapa que falhou.</p>
            <Glossary terms={["tcp_listener", "tokio", "error_source"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>A conversão das variáveis já foi testada. Agora faça o router receber essa configuração e observe se a política de host e a origem permitida aparecem na resposta.</p>
            <Subchapter title={<code>src/config/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>inputs</code>, <code>values</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/config/tests/mod.rs" checkpoint>{`mod inputs;
mod values;
`}</Code>
              <p>Atualize o arquivo para acrescentar <code>inputs</code> aos testes de configuração.</p>
            </Subchapter>
            <Subchapter title={<code>src/config/tests/inputs.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/config/tests/inputs.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/config/tests/inputs.rs" checkpoint>{`use crate::{
    app::router::build_app,
    config::{AppConfig, environment::Environment, http::TEST_JWT_SECRET},
    infra::database::sqlite::open_database,
};
use axum::{
    body::Body,
    http::{Request, StatusCode},
};
use tower::ServiceExt;

#[tokio::test]
async fn configured_http_values_reach_the_application() {
    let config = AppConfig::from_values(Environment {
        jwt_secret: Some(TEST_JWT_SECRET.to_string()),
        bind_address: Some("127.0.0.1:8100".into()),
        database_path: Some(":memory:".into()),
        cors_origins: Some("https://frontend.example".into()),
        allowed_hosts: Some("api.example".into()),
        log_filter: Some("warn".into()),
    })
    .expect("a configuração deveria ser válida");
    assert_eq!(config.server.bind_address.port(), 8100);
    assert_eq!(config.database.path, ":memory:");
    assert_eq!(config.logging.filter.to_string(), "warn");
    let database = open_database(&config.database.path)
        .await
        .expect("o banco deveria abrir");
    let app = build_app(database, config.http);
    for (host, expected) in [
        ("api.example", StatusCode::OK),
        ("localhost", StatusCode::FORBIDDEN),
    ] {
        let request = Request::builder()
            .uri("/health")
            .header("host", host)
            .header("origin", "https://frontend.example")
            .body(Body::empty())
            .expect("a requisição deveria ser válida");
        let response = app
            .clone()
            .oneshot(request)
            .await
            .expect("a aplicação deveria responder");
        assert_eq!(response.status(), expected);
        if expected == StatusCode::OK {
            assert_eq!(
                response.headers()["access-control-allow-origin"],
                "https://frontend.example"
            );
        }
    }
}

#[test]
fn missing_or_empty_log_filter_keeps_info_default() {
    for log_filter in [None, Some(String::new())] {
        let config = AppConfig::from_values(Environment {
            log_filter,
            jwt_secret: Some(TEST_JWT_SECRET.to_string()),
            ..Environment::default()
        })
        .expect("o filtro deveria aceitar o padrão");
        assert_eq!(config.logging.filter.to_string(), "info");
    }
}
`}</Code>
              <p>Monte um AppConfig a partir de valores fornecidos pelo próprio teste. Depois envie ao router o mesmo pedido com dois hosts e confira a resposta em cada caso. O último teste cobre o filtro padrão de log.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "cors", "environment_variables"]} />
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>Com a aplicação montada, prepare os módulos que vão exercitar cadastro e login.</p>
            <Subchapter title="Crie a pasta desta etapa">
              <p>Crie esta pasta na raiz do projeto para os arquivos que serão usados a seguir.</p>
              <Code language="bash">{`mkdir -p src/app/tests
`}</Code>
              <p>Execute na raiz do projeto. No PowerShell, crie a pasta pelo editor ou use <code>New-Item -ItemType Directory -Force src/app/tests</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/mod.rs</code>}>
              <p>Registre <code>router</code>, <code>tests</code> para que o compilador encontre os arquivos desta etapa. O atributo <code>#[cfg(test)]</code> inclui a declaração de testes quando o Cargo compila a suíte.</p>
              <Code language="rust" path="src/app/mod.rs" checkpoint>{`pub mod router;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Substitua o arquivo para incluir <code>tests</code> depois de <code>router</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>signin</code>, <code>signup</code>, <code>support</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/app/tests/mod.rs" checkpoint>{`mod signin;
mod signup;
mod support;
`}</Code>
              <p>Declare os cenários de cadastro e login e o módulo com as funções de apoio.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[10]}>
            <p>Os testes chamam o router diretamente e verificam status e JSON. A estrutura também deixa funções de apoio para as próximas rotas de lista e tarefa. Vamos usá-las quando essas rotas estiverem disponíveis.</p>
            <Subchapter title={<code>src/app/tests/support.rs</code>}>
              <p>Separe o preparo que os cenários compartilham. Isso deixa cada teste livre para mostrar somente os dados e as chamadas que variam.</p>
              <Code language="rust" path="src/app/tests/support.rs" checkpoint>{`use std::time::{SystemTime, UNIX_EPOCH};

use crate::{
    app::router::build_app,
    config::http::{HttpConfig, TEST_JWT_SECRET},
    features::user::infra::jwt::JwtIssuer,
    infra::database::sqlite::test_support::{TEST_SESSION_ID, owned_test_database},
    shared::test_support::test_user_id,
};
use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, StatusCode, header::AUTHORIZATION},
    response::Response,
};
use serde_json::{Value, json};
use tower::ServiceExt;

pub async fn test_app() -> Router {
    build_app(owned_test_database().await, HttpConfig::default())
}

pub fn test_bearer() -> String {
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();
    let token = JwtIssuer::new(TEST_JWT_SECRET.as_bytes())
        .issue(test_user_id(), TEST_SESSION_ID, now + 900)
        .expect("o token de teste deveria ser emitido");
    format!("Bearer {token}")
}

pub async fn request(app: &Router, method: &str, path: &str, body: &str) -> Response {
    let bearer = test_bearer();
    request_with_authorization(app, method, path, body, Some(&bearer)).await
}

pub async fn request_with_authorization(
    app: &Router,
    method: &str,
    path: &str,
    body: &str,
    authorization: Option<&str>,
) -> Response {
    let mut builder = Request::builder()
        .method(method)
        .uri(path)
        .header("host", "localhost")
        .header("content-type", "application/json");

    if let Some(value) = authorization {
        builder = builder.header(AUTHORIZATION, value);
    }

    let request = builder
        .body(Body::from(body.to_owned()))
        .expect("a requisição HTTP de teste deveria ser construída");

    app.clone()
        .oneshot(request)
        .await
        .expect("o roteador deveria processar a requisição")
}

pub async fn json_body(response: Response) -> Value {
    assert_eq!(response.headers()["content-type"], "application/json");
    let bytes = to_bytes(response.into_body(), 1024 * 1024)
        .await
        .expect("o corpo da resposta deveria ser legível");
    serde_json::from_slice(&bytes).expect("a resposta deveria conter JSON válido")
}

pub fn default_page(items: Value) -> Value {
    json!({"items": items, "pagination": {"limit": 50, "offset": 0, "has_more": false}})
}

pub async fn create_list_id(app: &Router) -> String {
    let response = request(app, "POST", "/lists", r#"{"name":"Escola"}"#).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await["id"]
        .as_str()
        .expect("a lista criada deveria ter um ID textual")
        .to_string()
}

pub async fn create_task(
    app: &Router,
    list_id: &str,
    name: &str,
    description: Option<&str>,
) -> Value {
    let body = json!({"list_id": list_id, "name": name, "description": description});
    let response = request(app, "POST", "/tasks", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}

pub async fn seeded_app() -> (Router, Value, Value) {
    let app = test_app().await;
    let response = request(&app, "POST", "/lists", r#"{"name":"Escola"}"#).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let list = json_body(response).await;
    let body = json!({"list_id": list["id"], "name": "Estudar", "description": "Texto anterior"});
    let response = request(&app, "POST", "/tasks", &body.to_string()).await;
    assert_eq!(response.status(), StatusCode::CREATED);
    let task = json_body(response).await;
    (app, list, task)
}

pub async fn register_bearer(app: &Router, email: &str) -> String {
    let tokens = register_session(app, email).await;
    format!("Bearer {}", tokens["access_token"].as_str().unwrap())
}

pub async fn register_session(app: &Router, email: &str) -> Value {
    let body = json!({"name":"Fixture", "email":email, "password":"minha-senha"});
    let response =
        request_with_authorization(app, "POST", "/signup", &body.to_string(), None).await;
    assert_eq!(response.status(), StatusCode::CREATED);

    signin_session(app, email).await
}

pub async fn signin_session(app: &Router, email: &str) -> Value {
    let body = json!({"email":email, "password":"minha-senha"});
    let response =
        request_with_authorization(app, "POST", "/signin", &body.to_string(), None).await;
    assert_eq!(response.status(), StatusCode::OK);
    json_body(response).await
}

pub async fn renew(app: &Router, refresh_token: &str) -> Response {
    let body = json!({"refresh_token": refresh_token}).to_string();
    request_with_authorization(app, "POST", "/refresh", &body, None).await
}
`}</Code>
              <p>O router roda no próprio teste com uma base em memória. request envia uma sessão de apoio e request_with_authorization deixa escolher ou omitir a credencial. register_session passa pelo cadastro e pelo login quando o cenário precisa de uma conta real.</p>
            </Subchapter>
            <Subchapter title={<code>src/app/tests/signup.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/app/tests/signup.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/app/tests/signup.rs" checkpoint>{`use sqlx::SqlitePool;

use axum::{Router, http::StatusCode};
use serde_json::json;

use crate::{
    app::{
        router::build_app,
        tests::support::{json_body, request, test_app},
    },
    config::http::HttpConfig,
    features::user::{
        app::interfaces::user_repository::UserRepository,
        domain::{user_email::UserEmail, user_id::UserId},
        infra::repositories::sqlite::sqlite_user_repository::SqliteUserRepository,
    },
    infra::database::sqlite::open_database,
};

async fn signup_app() -> (Router, SqlitePool) {
    let pool = open_database(":memory:").await.unwrap();
    let app = build_app(pool.clone(), HttpConfig::default());
    (app, pool)
}

#[tokio::test]
async fn signup_creates_user_and_returns_only_public_fields() {
    let (app, pool) = signup_app().await;
    let response = request(
        &app,
        "POST",
        "/signup",
        r#"{"name":"  Maria Silva  ","email":"  Maria@Example.COM  ","password":"minha-senha"}"#,
    )
    .await;
    assert_eq!(response.status(), StatusCode::CREATED);

    let body = json_body(response).await;
    let id: UserId = body["id"].as_str().unwrap().parse().unwrap();
    assert_eq!(
        body,
        json!({"id": id.to_string(), "name": "Maria Silva", "email": "maria@example.com"})
    );

    let repository = SqliteUserRepository::new(pool);
    let email = UserEmail::try_from("maria@example.com".to_string()).unwrap();
    let saved = repository.find_by_email(&email).await.unwrap().unwrap();

    assert_eq!(saved.id, id);
    assert!(saved.password_hash.as_str().starts_with("$argon2id$"));
}

#[tokio::test]
async fn signup_returns_conflict_for_duplicate_email() {
    let app = test_app().await;
    let first = request(
        &app,
        "POST",
        "/signup",
        r#"{"name":"Maria","email":"maria@example.com","password":"primeira-senha"}"#,
    )
    .await;
    assert_eq!(first.status(), StatusCode::CREATED);

    let repeated = request(
        &app,
        "POST",
        "/signup",
        r#"{"name":"Outra pessoa","email":"  MARIA@EXAMPLE.COM  ","password":"outra-senha"}"#,
    )
    .await;

    assert_eq!(repeated.status(), StatusCode::CONFLICT);
    assert_eq!(
        json_body(repeated).await,
        json!({"code": "conflict", "message": "email já cadastrado"})
    );
}

#[tokio::test]
async fn signup_rejects_invalid_inputs_without_creating_users() {
    let (app, pool) = signup_app().await;

    for body in [
        r#"{"name":" ","email":"maria@example.com","password":"minha-senha"}"#,
        r#"{"name":"Maria","email":"inválido","password":"minha-senha"}"#,
        r#"{"name":"Maria","email":"maria@example.com","password":"curta"}"#,
    ] {
        let response = request(&app, "POST", "/signup", body).await;
        assert_eq!(response.status(), StatusCode::BAD_REQUEST);
        assert_eq!(json_body(response).await["code"], "invalid_request");
    }

    let response = request(
        &app,
        "POST",
        "/signup",
        r#"{"name":"Maria","email":"maria@example.com","password":"minha-senha","role":"admin"}"#,
    )
    .await;
    assert_eq!(response.status(), StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(json_body(response).await["code"], "invalid_json");

    let user_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM users")
        .fetch_one(&pool)
        .await
        .unwrap();
    assert_eq!(user_count, 0);
}

#[tokio::test]
async fn openapi_documents_signup_with_separate_request_and_response() {
    let app = test_app().await;
    let response = request(&app, "GET", "/openapi.json", "").await;
    assert_eq!(response.status(), StatusCode::OK);

    let document = json_body(response).await;
    let signup = &document["paths"]["/signup"]["post"];
    assert_eq!(signup["operationId"], "signup");
    assert_eq!(
        signup["requestBody"]["content"]["application/json"]["schema"]["$ref"],
        "#/components/schemas/SignupRequest"
    );
    assert_eq!(
        signup["responses"]["201"]["content"]["application/json"]["schema"]["$ref"],
        "#/components/schemas/UserResponse"
    );

    for status in [
        "400", "403", "408", "409", "413", "415", "422", "500", "503",
    ] {
        assert_eq!(
            signup["responses"][status]["content"]["application/json"]["schema"]["$ref"],
            "#/components/schemas/ErrorResponse"
        );
    }

    let schemas = &document["components"]["schemas"];
    assert_eq!(schemas["SignupRequest"]["additionalProperties"], false);
    assert_eq!(
        schemas["SignupRequest"]["properties"]["password"]["writeOnly"],
        true
    );

    let fields = schemas["UserResponse"]["properties"].as_object().unwrap();
    assert_eq!(fields.len(), 3);
    for field in ["id", "name", "email"] {
        assert!(fields.contains_key(field));
    }
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>signup_creates_user_and_returns_only_public_fields</code>, <code>signup_returns_conflict_for_duplicate_email</code>, <code>signup_rejects_invalid_inputs_without_creating_users</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <CodeExample language="text" title="O que conferir na resposta de cadastro">{`status 201 → id, name e email no JSON → hash da senha ausente
`}</CodeExample>
            <p>A asserção de corpo confirma o contrato público, além de verificar que o cadastro aconteceu.</p>
            <Glossary terms={["http_tests", "json"]} />
          </Chapter>
          <Chapter {...chapters[11]}>
            <p>O teste do cadastro já confirma os campos públicos da conta. Agora use as mesmas ferramentas para verificar a sessão e as respostas de login.</p>
            <Subchapter title={<code>src/app/tests/signin.rs</code>}>
              <p>Use este arquivo para conferir a etapa em <code>src/app/tests/signin.rs</code>. Localize a preparação do cenário, a operação chamada e as asserções que verificam o efeito.</p>
              <Code language="rust" path="src/app/tests/signin.rs" checkpoint>{`use std::time::{SystemTime, UNIX_EPOCH};

use axum::{
    Router,
    http::{StatusCode, header::CACHE_CONTROL},
};
use jsonwebtoken::{Algorithm, DecodingKey, Validation, decode};
use serde_json::{Value, json};

use crate::{
    app::tests::support::{json_body, request, test_app},
    config::http::TEST_JWT_SECRET,
};

async fn register(app: &Router) -> Value {
    let response = request(
        app,
        "POST",
        "/signup",
        r#"{"name":"Maria","email":"maria@example.com","password":"  minha-senha  "}"#,
    )
    .await;

    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}

#[tokio::test]
async fn signin_issues_signed_token_for_the_registered_user() {
    let app = test_app().await;
    let user = register(&app).await;
    let before = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();

    let response = request(
        &app,
        "POST",
        "/signin",
        r#"{"email":"  MARIA@EXAMPLE.COM  ","password":"  minha-senha  "}"#,
    )
    .await;

    let after = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();

    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(response.headers()[CACHE_CONTROL], "no-store");

    let body = json_body(response).await;
    let token = body["access_token"].as_str().unwrap();

    assert_eq!(body["token_type"], "Bearer");
    assert_eq!(body["expires_in"], 900);
    assert_eq!(body["refresh_expires_in"], 604_800);
    let refresh = body["refresh_token"].as_str().unwrap();
    assert_eq!(refresh.len(), 64);
    assert!(refresh.bytes().all(|byte| byte.is_ascii_hexdigit()));

    let claims = decode::<Value>(
        token,
        &DecodingKey::from_secret(TEST_JWT_SECRET.as_bytes()),
        &Validation::new(Algorithm::HS256),
    )
    .expect("a assinatura e a expiração deveriam ser válidas")
    .claims;

    assert_eq!(claims["sub"], user["id"]);
    assert!(
        claims["jti"]
            .as_str()
            .unwrap()
            .parse::<uuid::Uuid>()
            .is_ok()
    );
    assert!(
        claims["sid"]
            .as_str()
            .unwrap()
            .parse::<uuid::Uuid>()
            .is_ok()
    );
    let exp = claims["exp"].as_u64().unwrap();
    assert!((before + 900..=after + 900).contains(&exp));
}

#[tokio::test]
async fn signin_returns_the_same_error_for_wrong_password_and_unknown_email() {
    let app = test_app().await;
    register(&app).await;

    for body in [
        r#"{"email":"maria@example.com","password":"minha-senha"}"#,
        r#"{"email":"outra@example.com","password":"  minha-senha  "}"#,
    ] {
        let response = request(&app, "POST", "/signin", body).await;

        assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
        assert_eq!(
            json_body(response).await,
            json!({"code": "unauthorized", "message": "email ou senha inválidos"})
        );
    }
}

#[tokio::test]
async fn signin_rejects_invalid_input_before_authentication() {
    let app = test_app().await;
    let response = request(
        &app,
        "POST",
        "/signin",
        r#"{"email":"invalido","password":"minha-senha"}"#,
    )
    .await;

    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
    assert_eq!(json_body(response).await["code"], "invalid_request");
}

#[tokio::test]
async fn openapi_documents_signin() {
    let app = test_app().await;
    let response = request(&app, "GET", "/openapi.json", "").await;
    assert_eq!(response.status(), StatusCode::OK);

    let document = json_body(response).await;
    let signin = &document["paths"]["/signin"]["post"];

    assert_eq!(signin["operationId"], "signin");
    assert_eq!(
        signin["responses"]["200"]["content"]["application/json"]["schema"]["$ref"],
        "#/components/schemas/TokenResponse"
    );
    assert_eq!(
        signin["responses"]["401"]["content"]["application/json"]["schema"]["$ref"],
        "#/components/schemas/ErrorResponse"
    );
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>signin_issues_signed_token_for_the_registered_user</code>, <code>signin_returns_the_same_error_for_wrong_password_and_unknown_email</code>, <code>signin_rejects_invalid_input_before_authentication</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "json", "argon2id", "jwt"]} />
          </Chapter>
          <Chapter {...chapters[12]}>
            <p>Preencha o segredo no arquivo .env e use um banco de estudo vazio. Abra o servidor em um terminal e deixe-o rodando enquanto envia cadastro e login por outro.</p>
            <Subchapter title="Bash no Linux ou WSL">
            <Code language="bash">{`cp .env.example .env
od -An -N32 -tx1 /dev/urandom | tr -d ' \\n'
`}</Code>
            <p>No Bash, copie o exemplo apenas se o .env ainda não existir. Quando precisar preencher JWT_SECRET, execute o segundo comando. Ele lê 32 bytes aleatórios e imprime 64 dígitos hexadecimais. Cole a saída no valor de JWT_SECRET e retire o # do início da linha.</p>
            </Subchapter>
            <Subchapter title="PowerShell no Windows">
            <Code language="text">{`Copy-Item .env.example .env
$bytes = [byte[]]::new(32)
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
-join ($bytes | ForEach-Object { $_.ToString('x2') })
`}</Code>
            <p>No PowerShell, copie o .env.example apenas se o .env ainda não existir. Quando precisar preencher JWT_SECRET, execute as linhas seguintes. O último comando imprime o valor hexadecimal para a linha JWT_SECRET do seu arquivo local.</p>
            </Subchapter>
            <Code language="bash">{`cargo run
`}</Code>
            <p>Execute na pasta da API, com o segredo preenchido e sem reaproveitar um banco de outro projeto. O arquivo padrão todo.db será criado se faltar. O terminal deve indicar que a API está escutando em 127.0.0.1:8000.</p>
            <Code language="bash">{`xh GET http://127.0.0.1:8000/health
`}</Code>
            <p>A API deve devolver 200 e o texto API funcionando. Use os próximos comandos em outro terminal.</p>
            <Code language="bash">{`xh POST http://127.0.0.1:8000/signup name=Lia email=lia@example.test password=senha-da-lia
`}</Code>
            <p>Espere 201 com ID, nome e e-mail. Use a senha fictícia apenas neste exercício.</p>
            <Code language="bash">{`xh POST http://127.0.0.1:8000/signin email=lia@example.test password=senha-da-lia
`}</Code>
            <p>Espere 200 com access_token e refresh_token. Nas próximas aulas, faça login de novo para copiar tokens válidos. Pare o processo com Ctrl+C antes de modificar o código.</p>
            <Glossary terms={["environment_variables", "xh", "jwt", "refresh_token"]} />
          </Chapter>
          <Chapter {...chapters[13]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 163 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[14]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`authentication-and-configuration/
└── Cargo.toml
src/
├── app_state.rs
├── main.rs
└── openapi.rs
src/app/
├── mod.rs
└── router.rs
src/app/tests/
├── mod.rs
├── signin.rs
├── signup.rs
└── support.rs
src/config/tests/
├── inputs.rs
└── mod.rs
src/features/user/infra/http/
├── mod.rs
├── refresh.rs
├── routes.rs
├── signin.rs
├── signout.rs
├── signup.rs
├── token_response.rs
└── user_response.rs
src/startup/
├── error.rs
├── mod.rs
└── run.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[15]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
