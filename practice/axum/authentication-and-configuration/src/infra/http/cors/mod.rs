mod config;

pub use crate::infra::http::cors::config::{CorsConfig, CorsConfigError};

#[cfg(test)]
mod tests;
