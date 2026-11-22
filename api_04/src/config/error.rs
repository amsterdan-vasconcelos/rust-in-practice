use crate::infra::http::{cors::CorsConfigError, hosts::HostsConfigError};
use std::net::AddrParseError;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum ConfigError {
    #[error("API_BIND_ADDRESS deve conter um endereço IP com porta, como 127.0.0.1:8000")]
    InvalidBindAddress(#[source] AddrParseError),
    #[error("DATABASE_PATH não pode ser vazio")]
    EmptyDatabasePath,
    #[error("não foi possível configurar CORS_ALLOWED_ORIGINS")]
    Cors(#[from] CorsConfigError),
    #[error("não foi possível configurar API_ALLOWED_HOSTS")]
    Hosts(#[from] HostsConfigError),
    #[error("não foi possível configurar RUST_LOG")]
    Logging(#[source] tracing_subscriber::filter::ParseError),
    #[error("a variável {0} deve conter texto Unicode válido")]
    NonUnicodeEnvironment(&'static str),
    #[error("JWT_SECRET deve ser definida")]
    MissingJwtSecret,
    #[error("JWT_SECRET deve ter 64 caracteres hexadecimais")]
    InvalidJwtSecret,
}
