mod authority;
mod config;
mod validation;

pub use config::{HostsConfig, HostsConfigError};
pub use validation::validate;

#[cfg(test)]
mod tests;
