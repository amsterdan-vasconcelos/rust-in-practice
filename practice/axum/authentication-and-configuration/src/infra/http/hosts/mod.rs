mod authority;
mod config;
mod validation;

pub use crate::infra::http::hosts::config::{HostsConfig, HostsConfigError};
pub use crate::infra::http::hosts::validation::validate;

#[cfg(test)]
mod tests;
