use sqlx::{
    SqlitePool,
    sqlite::{SqliteConnectOptions, SqlitePoolOptions},
};

pub async fn open_database(path: &str) -> Result<SqlitePool, sqlx::Error> {
    let options = SqliteConnectOptions::new()
        .filename(path)
        .in_memory(path == ":memory:")
        .create_if_missing(true)
        .foreign_keys(true);

    let database = SqlitePoolOptions::new()
        .max_connections(1)
        .idle_timeout(None)
        .max_lifetime(None)
        .connect_with(options)
        .await?;

    let mut transaction = database.begin().await?;

    for statement in [
        include_str!("migrations/0001_create_lists.sql"),
        include_str!("migrations/0002_index_lists.sql"),
        include_str!("migrations/0003_create_tasks.sql"),
        include_str!("migrations/0004_index_tasks.sql"),
    ] {
        sqlx::query(statement).execute(&mut *transaction).await?;
    }

    transaction.commit().await?;

    Ok(database)
}
