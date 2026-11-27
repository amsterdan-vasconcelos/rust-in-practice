use crate::config::ConfigError;
use std::env;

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
    pub fn read() -> Result<Self, ConfigError> {
        Ok(Self {
            bind_address: optional("API_BIND_ADDRESS")?,
            database_path: optional("DATABASE_PATH")?,
            cors_origins: optional("CORS_ALLOWED_ORIGINS")?,
            allowed_hosts: optional("API_ALLOWED_HOSTS")?,
            log_filter: optional("RUST_LOG")?,
            jwt_secret: optional("JWT_SECRET")?,
        })
    }
}

fn optional(variable: &'static str) -> Result<Option<String>, ConfigError> {
    match env::var(variable) {
        Ok(value) => Ok(Some(value)),
        Err(env::VarError::NotPresent) => Ok(None),
        Err(env::VarError::NotUnicode(_)) => Err(ConfigError::NonUnicodeEnvironment(variable)),
    }
}
