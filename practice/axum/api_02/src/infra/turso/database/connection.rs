use toasty::{Connection, Db, Error, sql};

pub async fn open_database(path: &str) -> Result<Db, Error> {
    let database = Db::builder()
        .models(toasty::models!(crate::*))
        .connect(&format!("turso:{path}"))
        .await?;
    let mut connection = connect(&database).await?;

    for statement in [
        include_str!("../migrations/0001_create_lists.sql"),
        include_str!("../migrations/0002_create_tasks.sql"),
        include_str!("../migrations/0003_index_lists.sql"),
        include_str!("../migrations/0004_index_tasks.sql"),
    ] {
        sql::statement(statement).exec(&mut connection).await?;
    }

    Ok(database)
}

pub async fn connect(database: &Db) -> Result<Connection, Error> {
    let mut connection = database.connection().await?;
    sql::statement("PRAGMA foreign_keys = ON")
        .exec(&mut connection)
        .await?;
    Ok(connection)
}
