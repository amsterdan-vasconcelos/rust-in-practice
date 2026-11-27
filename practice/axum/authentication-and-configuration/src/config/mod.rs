//! Ponto de entrada da configuração, carregada antes do runtime.
mod app_config;
pub mod database;
pub mod dotenv;
mod environment;
mod error;
pub mod http;
pub mod logging;
pub mod server;

pub use crate::config::app_config::AppConfig;
pub use crate::config::error::ConfigError;

#[cfg(test)]
mod tests;
