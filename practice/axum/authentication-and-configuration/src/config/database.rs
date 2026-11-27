use crate::config::ConfigError;
use std::time::Duration;

pub const BUSY_TIMEOUT: Duration = Duration::from_secs(2);
pub const POOL_SIZE: usize = 5;
pub const POOL_WAIT_TIMEOUT: Duration = Duration::from_secs(2);
pub const POOL_CREATE_TIMEOUT: Duration = Duration::from_secs(2);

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
