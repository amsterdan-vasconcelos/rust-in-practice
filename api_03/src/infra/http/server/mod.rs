mod connections;
mod error;
mod serve;

pub use error::ServerError;
pub use serve::serve;

#[cfg(test)]
mod tests;
