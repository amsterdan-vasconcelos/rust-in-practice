mod connections;
mod error;
mod serve;

pub use crate::infra::http::server::error::ServerError;
pub use crate::infra::http::server::serve::serve;

#[cfg(test)]
mod tests;
