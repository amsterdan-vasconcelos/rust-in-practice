#[cfg(test)]
mod benchmark;
mod connection;
pub mod sql;

pub use crate::infra::database::turso::connection::{DatabaseError, connect, open_database};

#[cfg(test)]
use crate::infra::database::turso::connection::open_pool;

#[cfg(test)]
mod tests;

#[cfg(test)]
mod pool_tests;

#[cfg(test)]
pub mod test_support;
