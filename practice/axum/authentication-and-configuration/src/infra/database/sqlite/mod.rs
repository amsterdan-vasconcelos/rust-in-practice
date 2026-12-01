mod connection;
mod legacy_schema;

pub mod sql;

pub use crate::infra::database::sqlite::connection::{DatabaseError, open_database};

#[cfg(test)]
mod pool_tests;

#[cfg(test)]
mod tests;

#[cfg(test)]
pub mod test_support;
