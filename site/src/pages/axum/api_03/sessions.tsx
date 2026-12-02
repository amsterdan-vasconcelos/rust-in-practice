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
  "Assinar e validar um JWT de acesso",
  "Persistir e rotacionar o refresh token",
  "Validar a sessão das rotas protegidas"
]

const chapters = [
  { id: "declare-as-dependencias-desta-etapa", title: "1. Declare as dependências desta etapa" },
  { id: "declare-os-modulos", title: "2. Declare o módulo de JWT" },
  { id: "assine-e-verifique-o-jwt", title: "3. Assine e verifique o JWT" },
  { id: "guarde-a-sessao-e-rotacione-o-token", title: "4. Guarde a sessão e rotacione o token" },
  { id: "crie-os-caminhos-desta-etapa", title: "5. Crie a pasta da integração HTTP" },
  { id: "traduza-falhas-de-conta-e-sessao", title: "6. Traduza falhas de conta e sessão" },
  { id: "leve-a-identidade-ate-os-handlers", title: "7. Leve a identidade até os handlers" },
  { id: "confira-a-etapa-antes-de-continuar", title: "8. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "9. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "10. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("sessions")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>O login acabou de provar quem é Lia. Para ela fazer a próxima requisição sem enviar a senha de novo, abra uma sessão e devolva duas credenciais com papéis diferentes.</p>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">Os dois tokens e a sessão persistida</p>
            <ol class="grid gap-1">
              <li>Assine o access token com a identidade da conta e da sessão.</li>
              <li>Guarde o hash do refresh token e troque-o na renovação.</li>
              <li>Confirme que a sessão ainda está ativa antes de passar ao handler.</li>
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
dotenvy = "0.15.7"
jsonwebtoken = { version = "10.4.0", default-features = false, features = ["rust_crypto"] }
serde = { version = "1.0.229", features = ["derive"] }
serde_json = "1.0.154"
sha2 = "0.10.9"
sqlx = { version = "0.9.1", default-features = false, features = ["runtime-tokio", "sqlite", "macros", "migrate"] }
thiserror = "2.0.21"
tokio = { version = "1.54.1", features = ["macros", "rt-multi-thread", "time", "sync"] }
tower-http = { version = "0.7.1", features = ["cors", "timeout"] }
tracing = "0.1.44"
tracing-subscriber = { version = "0.3.23", features = ["env-filter"] }
url = "2.5.8"
utoipa = "6"
uuid = { version = "1.29.2", features = ["v4"] }

[dev-dependencies]
tempfile = "3.27.0"
`}</Code>
            </Subchapter>
            <ul>
              <li><code>jsonwebtoken</code> assina e valida tokens. Desativamos as features padrão e ativamos <code>rust_crypto</code> para usar a implementação RustCrypto.</li>
              <li><code>sha2</code> fornece <code>Sha256</code> para guardar o hash dos refresh tokens aleatórios. Senhas continuam usando Argon2id, que tem custo ajustável de memória e CPU.</li>
            </ul>
            <Glossary terms={["cargo", "cargo_features"]} />
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Antes de escrever a assinatura do token, registre o emissor na feature de usuários.</p>
            <Subchapter title={<code>src/features/user/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>argon2_password_hasher</code>, <code>jwt</code>, <code>repositories</code>, <code>services</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/mod.rs">{`pub mod argon2_password_hasher;
pub mod jwt;
pub mod repositories;
pub mod services;
`}</Code>
              <p>Acrescente <code>jwt</code> à infraestrutura de usuários. O próximo capítulo implementa o emissor.</p>
            </Subchapter>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>O access token dura até 15 minutos. A assinatura protege o conteúdo contra alterações. Vamos emitir o identificador da conta, o prazo e o ID da sessão, e só aceitar os dados depois de validar a assinatura e as claims.</p>
            <Subchapter title={<code>src/features/user/infra/jwt.rs</code>}>
              <p>As chamadas protegidas precisam transportar identidades verificáveis. Monte a emissão e a leitura dos tokens em um tipo que centraliza a assinatura e as regras de verificação.</p>
              <Code language="rust" path="src/features/user/infra/jwt.rs" checkpoint>{`use jsonwebtoken::{Algorithm, DecodingKey, EncodingKey, Header, Validation, decode, encode};
use serde::{Deserialize, Serialize};
use thiserror::Error;
use uuid::Uuid;

use crate::features::user::domain::user_id::UserId;

pub const ACCESS_TOKEN_TTL_SECONDS: u64 = 15 * 60;

pub struct JwtIssuer {
    key: EncodingKey,
    decoding_key: DecodingKey,
}

#[derive(Serialize, Deserialize)]
struct Claims {
    sub: String,
    exp: u64,
    jti: String,
    sid: String,
}

#[derive(Clone, Copy)]
pub struct VerifiedToken {
    pub user_id: UserId,
    #[cfg(test)]
    pub expires_at: u64,
    pub session_id: Uuid,
}

#[derive(Debug, Error)]
pub enum JwtVerifyError {
    #[error("token inválido")]
    Decode(#[from] jsonwebtoken::errors::Error),

    #[error("identificador de usuário inválido no token")]
    Subject(#[source] uuid::Error),

    #[error("identificador inválido no token")]
    TokenId(#[source] uuid::Error),

    #[error("identificador de sessão inválido no token")]
    SessionId(#[source] uuid::Error),
}

impl JwtIssuer {
    pub fn new(secret: &[u8]) -> Self {
        Self {
            key: EncodingKey::from_secret(secret),
            decoding_key: DecodingKey::from_secret(secret),
        }
    }

    pub fn issue(
        &self,
        user_id: UserId,
        session_id: Uuid,
        expires_at: u64,
    ) -> Result<String, jsonwebtoken::errors::Error> {
        let claims = Claims {
            sub: user_id.to_string(),
            exp: expires_at,
            jti: Uuid::new_v4().to_string(),
            sid: session_id.to_string(),
        };

        encode(&Header::new(Algorithm::HS256), &claims, &self.key)
    }

    pub fn verify(&self, token: &str) -> Result<VerifiedToken, JwtVerifyError> {
        let mut validation = Validation::new(Algorithm::HS256);
        validation.set_required_spec_claims(&["sub", "exp"]);
        validation.leeway = 0;
        validation.reject_tokens_expiring_in_less_than = 1;

        let decoded = decode::<Claims>(token, &self.decoding_key, &validation)?;

        let claims = decoded.claims;
        claims
            .jti
            .parse::<Uuid>()
            .map_err(JwtVerifyError::TokenId)?;
        Ok(VerifiedToken {
            user_id: claims.sub.parse().map_err(JwtVerifyError::Subject)?,
            #[cfg(test)]
            expires_at: claims.exp,
            session_id: claims.sid.parse().map_err(JwtVerifyError::SessionId)?,
        })
    }
}
`}</Code>
              <p>Na emissão, sub é o UserId, exp é o horário de expiração, jti identifica a emissão e sid identifica a sessão. HS256 usa a mesma chave secreta para assinar e verificar. As claims são legíveis e devem guardar só dados apropriados. verify exige HS256, checa o prazo e tenta converter os identificadores antes de produzir VerifiedToken.</p>
            </Subchapter>
            <CodeExample language="text" title="O que o verificador tira do access token">{`JWT apresentado → validar assinatura e expiração
                → interpretar os IDs da conta e da sessão
                → identidade verificada para a próxima checagem
`}</CodeExample>
            <p>A assinatura permite detectar alterações. A confirmação de que a sessão continua ativa é feita separadamente no SQLite.</p>
            <Glossary terms={["jwt", "uuid", "serde", "result"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>O refresh token é uma credencial opaca. Guarde só seu hash e troque-o numa transação quando chegar uma renovação. Cada sessão dura no máximo sete dias desde a criação, mesmo que seja renovada várias vezes.</p>
            <Subchapter title={<code>src/features/user/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>argon2_password_hasher</code>, <code>jwt</code>, <code>repositories</code>, <code>services</code>, <code>sessions</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/mod.rs">{`pub mod argon2_password_hasher;
pub mod jwt;
pub mod repositories;
pub mod services;
pub mod sessions;
`}</Code>
              <p>Substitua o arquivo para manter <code>jwt</code> e acrescentar o módulo <code>sessions</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/sessions.rs</code>}>
              <p>A validade do access token depende de uma sessão que ainda existe. Grave o estado de renovação e faça a troca do token no banco antes de confirmar a operação.</p>
              <Code language="rust" path="src/features/user/infra/sessions.rs" checkpoint>{`use std::{
    num::TryFromIntError,
    time::{SystemTime, SystemTimeError, UNIX_EPOCH},
};

use sha2::{Digest, Sha256};
use sqlx::SqlitePool;
use thiserror::Error;
use uuid::Uuid;

use crate::features::user::{
    app::interfaces::user_repository::UserRepositoryError,
    domain::user_id::UserId,
    infra::jwt::{ACCESS_TOKEN_TTL_SECONDS, JwtIssuer, VerifiedToken},
};

const REFRESH_TOKEN_TTL_SECONDS: u64 = 7 * 24 * 60 * 60;

pub struct Sessions {
    pool: SqlitePool,
    jwt: JwtIssuer,
}

pub struct SessionTokens {
    pub access_token: String,
    pub refresh_token: String,
    pub expires_in: u64,
    pub refresh_expires_in: u64,
}

#[derive(Debug, Error)]
pub enum SessionError {
    #[error("não foi possível obter a hora da sessão")]
    Clock(#[from] SystemTimeError),

    #[error("o horário da sessão está fora do limite do SQLite")]
    Timestamp(#[from] TryFromIntError),

    #[error("não foi possível assinar o token de acesso")]
    Encode(#[from] jsonwebtoken::errors::Error),

    #[error(transparent)]
    Repository(#[from] UserRepositoryError),
}

impl From<sqlx::Error> for SessionError {
    fn from(error: sqlx::Error) -> Self {
        UserRepositoryError::from(error).into()
    }
}

impl Sessions {
    pub fn new(pool: SqlitePool, jwt: JwtIssuer) -> Self {
        Self { pool, jwt }
    }

    pub async fn start(&self, user_id: UserId) -> Result<SessionTokens, SessionError> {
        let mut transaction = self.pool.begin_with("BEGIN IMMEDIATE").await?;
        let now = unix_seconds()?;
        let expires_at = now + REFRESH_TOKEN_TTL_SECONDS;
        let session_id = Uuid::new_v4();
        let tokens = self.issue(user_id, session_id, new_refresh_token(), now, expires_at)?;

        sqlx::query("DELETE FROM refresh_sessions WHERE expires_at <= ?1")
            .bind(i64::try_from(now)?)
            .execute(&mut *transaction)
            .await?;
        sqlx::query(
            "INSERT INTO refresh_sessions (id, user_id, token_hash, expires_at)
             VALUES (?1, ?2, ?3, ?4)",
        )
        .bind(session_id.to_string())
        .bind(user_id.to_string())
        .bind(hash(&tokens.refresh_token))
        .bind(i64::try_from(expires_at)?)
        .execute(&mut *transaction)
        .await?;
        transaction.commit().await?;
        Ok(tokens)
    }

    pub async fn refresh(&self, token: &str) -> Result<Option<SessionTokens>, SessionError> {
        if token.len() != 64 || !token.bytes().all(|byte| byte.is_ascii_hexdigit()) {
            return Ok(None);
        }

        let mut transaction = self.pool.begin_with("BEGIN IMMEDIATE").await?;
        let now = unix_seconds()?;
        let refresh_token = new_refresh_token();

        let row = sqlx::query_as::<_, (String, String, i64)>(
            "UPDATE refresh_sessions SET token_hash = ?1
             WHERE token_hash = ?2 AND expires_at > ?3
             RETURNING id, user_id, expires_at",
        )
        .bind(hash(&refresh_token))
        .bind(hash(token))
        .bind(i64::try_from(now)?)
        .fetch_optional(&mut *transaction)
        .await?;

        // O hash é único. A emissão deve funcionar antes de confirmar a rotação.
        let Some((session_id, user_id, expires_at)) = row else {
            transaction.rollback().await?;
            return Ok(None);
        };
        let session_id = session_id
            .parse()
            .map_err(|error| UserRepositoryError::Persistence(Box::new(error)))?;
        let user_id = user_id
            .parse()
            .map_err(|error| UserRepositoryError::Persistence(Box::new(error)))?;
        let expires_at = u64::try_from(expires_at)
            .map_err(|error| UserRepositoryError::Persistence(Box::new(error)))?;
        let tokens = self.issue(user_id, session_id, refresh_token, now, expires_at)?;

        transaction.commit().await?;
        Ok(Some(tokens))
    }

    pub async fn authenticate(
        &self,
        value: &str,
    ) -> Result<Option<VerifiedToken>, UserRepositoryError> {
        let Ok(token) = self.jwt.verify(value) else {
            return Ok(None);
        };

        let active: bool = sqlx::query_scalar(
            "SELECT EXISTS(
                SELECT 1 FROM refresh_sessions
                WHERE id = ?1 AND user_id = ?2 AND expires_at > unixepoch()
             )",
        )
        .bind(token.session_id.to_string())
        .bind(token.user_id.to_string())
        .fetch_one(&self.pool)
        .await?;

        Ok(active.then_some(token))
    }

    pub async fn signout(&self, token: VerifiedToken) -> Result<(), UserRepositoryError> {
        sqlx::query("DELETE FROM refresh_sessions WHERE id = ?1 AND user_id = ?2")
            .bind(token.session_id.to_string())
            .bind(token.user_id.to_string())
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    fn issue(
        &self,
        user_id: UserId,
        session_id: Uuid,
        refresh_token: String,
        now: u64,
        session_expires_at: u64,
    ) -> Result<SessionTokens, jsonwebtoken::errors::Error> {
        let access_expires_at = (now + ACCESS_TOKEN_TTL_SECONDS).min(session_expires_at);
        Ok(SessionTokens {
            access_token: self.jwt.issue(user_id, session_id, access_expires_at)?,
            refresh_token,
            expires_in: access_expires_at - now,
            refresh_expires_in: session_expires_at - now,
        })
    }
}

fn unix_seconds() -> Result<u64, SystemTimeError> {
    Ok(SystemTime::now().duration_since(UNIX_EPOCH)?.as_secs())
}

fn new_refresh_token() -> String {
    format!("{}{}", Uuid::new_v4().simple(), Uuid::new_v4().simple())
}

fn hash(token: &str) -> String {
    format!("{:x}", Sha256::digest(token.as_bytes()))
}
`}</Code>
              <p>start cria uma sessão, descarta sessões vencidas e grava apenas o hash SHA-256 do refresh. O valor original é aleatório e vai para quem fez login. Na renovação, UPDATE localiza o hash anterior e confere expires_at, troca o hash e devolve a linha. Duas chamadas com o mesmo token só podem consumi-lo uma vez. O código só confirma a rotação depois de emitir o novo par, preservando o hash anterior se a emissão falhar. Em authenticate, a assinatura comprova a integridade do JWT e a consulta confirma que a sessão ainda está ativa. signout remove a sessão daquele Bearer, o que revoga também os outros JWTs emitidos para o mesmo sid.</p>
            </Subchapter>
            <CodeExample language="text" title="Rotação bem-sucedida de um refresh token">{`Token R1 → hash de R1 ainda está na sessão
Renovação → atualiza hash para o de R2 e emite novos tokens
Commit    → R2 fica utilizável, R1 deixa de encontrar a sessão
`}</CodeExample>
            <p>A troca ocorre dentro da transação. O código só confirma a escrita depois que a emissão dos tokens termina com sucesso.</p>
            <Glossary terms={["refresh_token", "jwt", "sql_transaction", "sql_returning", "sql_parameters"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Com o JWT e as sessões prontos, crie a pasta que vai adaptar seus erros à camada HTTP.</p>
            <Code language="bash">{`mkdir -p src/features/user/infra/http
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>O middleware vai lidar com falhas do repositório antes de chegar aos handlers. Prepare a conversão da feature de usuário para o envelope HTTP compartilhado.</p>
            <Subchapter title={<code>src/features/user/infra/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>argon2_password_hasher</code>, <code>http</code>, <code>jwt</code>, <code>repositories</code>, <code>services</code>, <code>sessions</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/mod.rs" checkpoint>{`pub mod argon2_password_hasher;
pub mod http;
pub mod jwt;
pub mod repositories;
pub mod services;
pub mod sessions;
`}</Code>
              <p>Substitua o arquivo pela versão cumulativa com o módulo <code>http</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/http/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>error</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/features/user/infra/http/mod.rs" checkpoint>{`mod error;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>error</code>.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/user/infra/http/error.rs</code>}>
              <p>Dê às falhas que vêm da aplicação um significado HTTP. Assim o status e o corpo seguem o mesmo formato nas rotas desta feature.</p>
              <Code language="rust" path="src/features/user/infra/http/error.rs" checkpoint>{`use crate::{
    features::user::{
        app::{
            interfaces::user_repository::UserRepositoryError,
            usecases::{sign_in::SignInError, sign_up::SignUpError},
        },
        domain::{
            user_email::UserEmailError, user_name::UserNameError, user_password::UserPasswordError,
        },
        infra::sessions::SessionError,
    },
    infra::http::error::ApiError,
};

impl From<UserRepositoryError> for ApiError {
    fn from(error: UserRepositoryError) -> Self {
        match error {
            error @ UserRepositoryError::Busy(_) => Self::ServiceUnavailable(Box::new(error)),
            error => Self::Internal(Box::new(error)),
        }
    }
}

impl From<SessionError> for ApiError {
    fn from(error: SessionError) -> Self {
        match error {
            SessionError::Repository(error) => error.into(),
            error => Self::Internal(Box::new(error)),
        }
    }
}

impl From<UserNameError> for ApiError {
    fn from(error: UserNameError) -> Self {
        Self::BadRequest(error.to_string())
    }
}

impl From<UserEmailError> for ApiError {
    fn from(error: UserEmailError) -> Self {
        Self::BadRequest(error.to_string())
    }
}

impl From<UserPasswordError> for ApiError {
    fn from(error: UserPasswordError) -> Self {
        Self::BadRequest(error.to_string())
    }
}

impl From<SignUpError> for ApiError {
    fn from(error: SignUpError) -> Self {
        match error {
            SignUpError::EmailAlreadyExists => Self::Conflict("email já cadastrado".to_string()),
            SignUpError::UserRepository(error @ UserRepositoryError::Busy(_)) => {
                Self::ServiceUnavailable(Box::new(error))
            }
            error => Self::Internal(Box::new(error)),
        }
    }
}

impl From<SignInError> for ApiError {
    fn from(error: SignInError) -> Self {
        match error {
            SignInError::InvalidCredentials => Self::Unauthorized(error.to_string()),
            SignInError::UserRepository(error @ UserRepositoryError::Busy(_)) => {
                Self::ServiceUnavailable(Box::new(error))
            }
            error => Self::Internal(Box::new(error)),
        }
    }
}
`}</Code>
              <p>Converta erros da dependência em erros desta camada. Observe a variante escolhida no match e o que fica disponível na causa, no status ou na mensagem de saída.</p>
            </Subchapter>
            <CodeExample language="text" title="Entrada inválida e falha de infraestrutura">{`Credencial recusada → erro de autenticação
Banco temporariamente ocupado → erro de disponibilidade
`}</CodeExample>
            <p>A tradução preserva o motivo relevante para o cliente. Se a infraestrutura falhou, repetir a senha não resolve aquele problema.</p>
            <Glossary terms={["from_into", "into_response", "error_source"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Antes de encaminhar uma rota protegida, extraia Authorization, valide a sessão e coloque a identidade verificada nas extensões da requisição. Os handlers das próximas aulas vão receber esse valor para consultar o banco.</p>
            <Subchapter title={<code>src/infra/http/mod.rs</code>}>
              <p>Registre neste ponto da árvore os módulos <code>authentication</code>, <code>cors</code>, <code>error</code>, <code>hosts</code>. Use o bloco completo para colocar os arquivos desta etapa ao alcance dos imports seguintes.</p>
              <Code language="rust" path="src/infra/http/mod.rs" checkpoint>{`pub mod authentication;
pub mod cors;
pub mod error;
pub mod hosts;
`}</Code>
              <p>Acrescente <code>authentication</code> ao módulo global de HTTP. O middleware vai usar os serviços e a conversão de erros já prontos.</p>
            </Subchapter>
            <Subchapter title={<code>src/infra/http/authentication.rs</code>}>
              <p>As rotas protegidas precisam receber uma identidade verificada. Leia a credencial da requisição e só encaminhe a chamada quando a sessão estiver ativa.</p>
              <Code language="rust" path="src/infra/http/authentication.rs" checkpoint>{`use std::sync::Arc;

use axum::{
    Extension,
    extract::Request,
    http::{
        HeaderMap,
        header::{AUTHORIZATION, WWW_AUTHENTICATE},
    },
    middleware::Next,
    response::{IntoResponse, Response},
};

use crate::{features::user::infra::sessions::Sessions, infra::http::error::ApiError};

pub async fn require_user(
    Extension(sessions): Extension<Arc<Sessions>>,
    mut request: Request,
    next: Next,
) -> Response {
    let Some(bearer) = bearer_token(request.headers()) else {
        return unauthorized();
    };

    let token = match sessions.authenticate(bearer).await {
        Ok(Some(token)) => token,
        Ok(None) => return unauthorized(),
        Err(error) => return ApiError::from(error).into_response(),
    };

    request.extensions_mut().insert(token.user_id);
    request.extensions_mut().insert(token);
    next.run(request).await
}

fn unauthorized() -> Response {
    (
        [(WWW_AUTHENTICATE, "Bearer")],
        ApiError::Unauthorized("token de acesso ausente ou inválido".to_string()),
    )
        .into_response()
}

fn bearer_token(headers: &HeaderMap) -> Option<&str> {
    let mut authorization = headers.get_all(AUTHORIZATION).iter();
    let value = authorization.next()?.to_str().ok()?;

    if authorization.next().is_some() {
        return None;
    }

    let mut parts = value.split_ascii_whitespace();
    let scheme = parts.next()?;
    let token = parts.next()?;

    if !scheme.eq_ignore_ascii_case("Bearer") || parts.next().is_some() {
        return None;
    }

    Some(token)
}
`}</Code>
              <p>O filtro lê um único Authorization no formato Bearer. Quando a sessão é válida, insere UserId e VerifiedToken na requisição e chama next. Sem sessão válida, retorna 401 com WWW-Authenticate.</p>
            </Subchapter>
            <CodeExample language="text" title="O fluxo em uma rota protegida">{`Authorization: Bearer <access token> → JWT válido → sessão ativa → identidade da conta → handler
`}</CodeExample>
            <p>A camada protege a entrada da rota. A identidade que ela fornece é usada depois para restringir o acesso à lista ou à tarefa.</p>
            <Glossary terms={["user_authorization", "middleware", "extractors", "jwt"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 150 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`authentication-and-configuration/
└── Cargo.toml
src/features/user/infra/
├── jwt.rs
├── mod.rs
└── sessions.rs
src/features/user/infra/http/
├── error.rs
└── mod.rs
src/infra/http/
├── authentication.rs
└── mod.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[9]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
