use std::{
    hint::black_box,
    time::{Duration, Instant},
};

use toasty::{Db, sql};
use turso::{Connection, Database};

use crate::{
    config::database::BUSY_TIMEOUT,
    features::{
        list::infra::repositories::turso::find_lists::SQL as LIST_PAGE_SQL,
        task::infra::repositories::turso::find_tasks_by_list::SQL as TASK_PAGE_SQL,
        user::domain::user_id::TEST_USER_ID,
    },
    infra::database::turso::{
        benchmark::fixtures::{LIST_ID, native_connect},
        connect,
    },
};

#[derive(Clone, Copy)]
pub(super) enum Query {
    Lists,
    Tasks,
}

impl Query {
    fn sql(self) -> &'static str {
        match self {
            Self::Lists => LIST_PAGE_SQL,
            Self::Tasks => TASK_PAGE_SQL,
        }
    }

    fn native_params(self) -> Vec<turso::Value> {
        match self {
            Self::Lists => vec![
                turso::Value::Text(TEST_USER_ID.to_string()),
                turso::Value::Integer(51),
                turso::Value::Integer(0),
            ],
            Self::Tasks => vec![
                turso::Value::Text(LIST_ID.to_string()),
                turso::Value::Integer(51),
                turso::Value::Integer(0),
                turso::Value::Text(TEST_USER_ID.to_string()),
            ],
        }
    }

    fn pooled_query(self) -> sql::Query {
        let query = sql::query(self.sql());
        match self {
            Self::Lists => query.bind(TEST_USER_ID).bind(51_i64).bind(0_i64),
            Self::Tasks => query
                .bind(LIST_ID)
                .bind(51_i64)
                .bind(0_i64)
                .bind(TEST_USER_ID),
        }
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum Mode {
    Fresh,
    Reused,
    Cached,
}

#[derive(Clone, Copy)]
pub(super) enum Operation {
    Timer,
    Create,
    BusyTimeout,
    ForeignKeys,
    Configure,
    Lifecycle,
    PoolCheckout,
    Prepare(Query, Mode),
    CachedMiss(Query),
    Read(Query, Mode),
    ReadPooled(Query),
}

pub(super) const CASES: &[(&str, Operation)] = &[
    ("timer_overhead", Operation::Timer),
    ("connection_create", Operation::Create),
    ("busy_timeout", Operation::BusyTimeout),
    ("foreign_keys", Operation::ForeignKeys),
    ("connection_configured", Operation::Configure),
    ("connection_lifecycle", Operation::Lifecycle),
    ("pool_checkout_return", Operation::PoolCheckout),
    (
        "lists_prepare_fresh",
        Operation::Prepare(Query::Lists, Mode::Fresh),
    ),
    (
        "lists_prepare_reused",
        Operation::Prepare(Query::Lists, Mode::Reused),
    ),
    ("lists_cached_miss", Operation::CachedMiss(Query::Lists)),
    (
        "lists_cached_hit",
        Operation::Prepare(Query::Lists, Mode::Cached),
    ),
    (
        "tasks_prepare_fresh",
        Operation::Prepare(Query::Tasks, Mode::Fresh),
    ),
    (
        "tasks_prepare_reused",
        Operation::Prepare(Query::Tasks, Mode::Reused),
    ),
    ("tasks_cached_miss", Operation::CachedMiss(Query::Tasks)),
    (
        "tasks_cached_hit",
        Operation::Prepare(Query::Tasks, Mode::Cached),
    ),
    (
        "lists_read_fresh",
        Operation::Read(Query::Lists, Mode::Fresh),
    ),
    (
        "lists_read_reused",
        Operation::Read(Query::Lists, Mode::Reused),
    ),
    (
        "lists_read_cached",
        Operation::Read(Query::Lists, Mode::Cached),
    ),
    ("lists_read_pooled", Operation::ReadPooled(Query::Lists)),
    (
        "tasks_read_fresh",
        Operation::Read(Query::Tasks, Mode::Fresh),
    ),
    (
        "tasks_read_reused",
        Operation::Read(Query::Tasks, Mode::Reused),
    ),
    (
        "tasks_read_cached",
        Operation::Read(Query::Tasks, Mode::Cached),
    ),
    ("tasks_read_pooled", Operation::ReadPooled(Query::Tasks)),
];

impl Operation {
    pub fn uses_pool(self) -> bool {
        matches!(self, Self::PoolCheckout | Self::ReadPooled(_))
    }

    pub fn reuses_connection(self) -> bool {
        matches!(
            self,
            Self::Prepare(_, Mode::Reused | Mode::Cached)
                | Self::Read(_, Mode::Reused | Mode::Cached)
        )
    }

    pub async fn sample(
        self,
        database: &Database,
        reused: Option<&Connection>,
        pool: Option<&Db>,
    ) -> Result<Duration, Box<dyn std::error::Error>> {
        let elapsed = match self {
            Self::Timer => Instant::now().elapsed(),
            Self::Create => {
                let started = Instant::now();
                let connection = database.connect()?;
                let elapsed = started.elapsed();
                black_box(&connection);
                drop(connection);
                elapsed
            }
            Self::BusyTimeout => {
                let connection = database.connect()?;
                let started = Instant::now();
                connection.busy_timeout(BUSY_TIMEOUT)?;
                started.elapsed()
            }
            Self::ForeignKeys => {
                let connection = database.connect()?;
                connection.busy_timeout(BUSY_TIMEOUT)?;
                let started = Instant::now();
                connection.execute("PRAGMA foreign_keys = ON", ()).await?;
                started.elapsed()
            }
            Self::Configure | Self::Lifecycle => {
                let started = Instant::now();
                let connection = native_connect(database).await?;
                if matches!(self, Self::Lifecycle) {
                    drop(connection);
                    started.elapsed()
                } else {
                    let elapsed = started.elapsed();
                    black_box(&connection);
                    drop(connection);
                    elapsed
                }
            }
            Self::PoolCheckout => {
                let pool = pool.expect("o caso deveria ter um pool");
                let started = Instant::now();
                let connection = connect(pool).await?;
                drop(connection);
                started.elapsed()
            }
            Self::Prepare(query, mode) => {
                let fresh = if mode == Mode::Fresh {
                    Some(native_connect(database).await?)
                } else {
                    None
                };
                let connection = fresh
                    .as_ref()
                    .or(reused)
                    .expect("a conexão deveria existir");
                let started = Instant::now();
                let statement = if mode == Mode::Cached {
                    connection.prepare_cached(query.sql()).await?
                } else {
                    connection.prepare(query.sql()).await?
                };
                let elapsed = started.elapsed();
                black_box(&statement);
                drop(statement);
                elapsed
            }
            Self::CachedMiss(query) => {
                let connection = native_connect(database).await?;
                let started = Instant::now();
                let statement = connection.prepare_cached(query.sql()).await?;
                let elapsed = started.elapsed();
                black_box(&statement);
                drop(statement);
                elapsed
            }
            Self::ReadPooled(query) => {
                let pool = pool.expect("o caso deveria ter um pool");
                let statement = query.pooled_query();
                let started = Instant::now();
                let mut connection = connect(pool).await?;
                let rows = statement.exec(&mut connection).await?;
                let count = rows.len();
                for row in rows {
                    black_box(row);
                }
                drop(connection);
                let elapsed = started.elapsed();
                assert_eq!(count, 51, "a página deveria conter 51 registros");
                elapsed
            }
            Self::Read(query, mode) => {
                let params = query.native_params();
                let started = Instant::now();
                let fresh = if mode == Mode::Fresh {
                    Some(native_connect(database).await?)
                } else {
                    None
                };
                let connection = fresh
                    .as_ref()
                    .or(reused)
                    .expect("a conexão deveria existir");
                let mut rows = if mode == Mode::Cached {
                    let mut statement = connection.prepare_cached(query.sql()).await?;
                    statement.query(params).await?
                } else {
                    connection.query(query.sql(), params).await?
                };
                let mut count = 0;
                while let Some(row) = rows.next().await? {
                    black_box(row);
                    count += 1;
                }
                drop(rows);
                drop(fresh);
                let elapsed = started.elapsed();
                assert_eq!(count, 51, "a página deveria conter 51 registros");
                elapsed
            }
        };
        Ok(elapsed)
    }
}
