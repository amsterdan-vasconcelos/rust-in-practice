use jsonwebtoken::{Algorithm, DecodingKey, EncodingKey, Header, Validation, decode, encode};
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
