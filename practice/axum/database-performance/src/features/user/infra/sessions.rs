use std::time::{SystemTime, SystemTimeError, UNIX_EPOCH};

use sha2::{Digest, Sha256};
use thiserror::Error;
use toasty::{Db, schema::Load, sql};
use toasty_core::driver::operation::TransactionMode;
use uuid::Uuid;

use crate::{
    features::user::{
        app::interfaces::user_repository::UserRepositoryError,
        domain::user_id::UserId,
        infra::jwt::{ACCESS_TOKEN_TTL_SECONDS, JwtIssuer, VerifiedToken},
    },
    infra::database::turso::connect,
};

const REFRESH_TOKEN_TTL_SECONDS: u64 = 7 * 24 * 60 * 60;

pub struct Sessions {
    pool: Db,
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

    #[error("não foi possível assinar o token de acesso")]
    Encode(#[from] jsonwebtoken::errors::Error),

    #[error(transparent)]
    Repository(#[from] UserRepositoryError),
}

impl From<toasty::Error> for SessionError {
    fn from(error: toasty::Error) -> Self {
        UserRepositoryError::from(error).into()
    }
}

impl Sessions {
    pub fn new(pool: Db, jwt: JwtIssuer) -> Self {
        Self { pool, jwt }
    }

    pub async fn start(&self, user_id: UserId) -> Result<SessionTokens, SessionError> {
        let mut connection = connect(&self.pool).await?;
        let mut transaction = connection
            .transaction_builder()
            .mode(TransactionMode::Immediate)
            .begin()
            .await?;
        let now = unix_seconds()?;
        let expires_at = now + REFRESH_TOKEN_TTL_SECONDS;
        let session_id = Uuid::new_v4();
        let tokens = self.issue(user_id, session_id, new_refresh_token(), now, expires_at)?;

        sql::statement("DELETE FROM refresh_sessions WHERE expires_at <= ?1")
            .bind(now)
            .exec(&mut transaction)
            .await?;
        sql::statement(
            "INSERT INTO refresh_sessions (id, user_id, token_hash, expires_at)
             VALUES (?1, ?2, ?3, ?4)",
        )
        .bind(session_id.to_string())
        .bind(user_id.to_string())
        .bind(hash(&tokens.refresh_token))
        .bind(expires_at)
        .exec(&mut transaction)
        .await?;
        transaction.commit().await?;
        Ok(tokens)
    }

    pub async fn refresh(&self, token: &str) -> Result<Option<SessionTokens>, SessionError> {
        if token.len() != 64 || !token.bytes().all(|byte| byte.is_ascii_hexdigit()) {
            return Ok(None);
        }

        let mut connection = connect(&self.pool).await?;
        let mut transaction = connection
            .transaction_builder()
            .mode(TransactionMode::Immediate)
            .begin()
            .await?;
        let now = unix_seconds()?;
        let refresh_token = new_refresh_token();

        let rows = sql::query(
            "UPDATE refresh_sessions SET token_hash = ?1
             WHERE token_hash = ?2 AND expires_at > ?3
             RETURNING id, user_id, expires_at",
        )
        .bind(hash(&refresh_token))
        .bind(hash(token))
        .bind(now)
        .exec(&mut transaction)
        .await?;

        // O hash é único. A emissão deve funcionar antes de confirmar a rotação.
        let Some(row) = rows.into_iter().next() else {
            transaction.rollback().await?;
            return Ok(None);
        };
        let (session_id, user_id, expires_at) = <(String, String, i64)>::load(row)?;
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

        let mut connection = connect(&self.pool).await?;
        let rows = sql::query(
            "SELECT 1 FROM refresh_sessions
             WHERE id = ?1 AND user_id = ?2 AND expires_at > unixepoch()",
        )
        .bind(token.session_id.to_string())
        .bind(token.user_id.to_string())
        .exec(&mut connection)
        .await?;

        Ok((!rows.is_empty()).then_some(token))
    }

    pub async fn signout(&self, token: VerifiedToken) -> Result<(), UserRepositoryError> {
        let mut connection = connect(&self.pool).await?;
        sql::statement("DELETE FROM refresh_sessions WHERE id = ?1 AND user_id = ?2")
            .bind(token.session_id.to_string())
            .bind(token.user_id.to_string())
            .exec(&mut connection)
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
