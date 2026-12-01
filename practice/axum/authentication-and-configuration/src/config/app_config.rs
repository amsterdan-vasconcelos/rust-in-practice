use std::collections::HashMap;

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
