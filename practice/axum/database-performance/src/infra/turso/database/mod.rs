mod connection;

pub use connection::{DatabaseError, connect, open_database};

#[cfg(test)]
pub(in crate::infra::turso) use connection::open_pool;

#[cfg(test)]
mod tests;

#[cfg(test)]
mod pool_tests;

#[cfg(test)]
mod benchmark;
