use std::time::Duration;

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
