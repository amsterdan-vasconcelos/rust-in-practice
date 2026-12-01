use crate::config::ConfigError;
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
