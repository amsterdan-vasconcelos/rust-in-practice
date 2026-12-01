use sqlx::SqliteConnection;

use crate::infra::database::sqlite::DatabaseError;

const INITIAL_MIGRATION: &str = include_str!("../../../../migrations/0001_initial.sql");

pub async fn validate(connection: &mut SqliteConnection) -> Result<(), DatabaseError> {
    let has_history: bool = sqlx::query_scalar(
        "SELECT EXISTS(SELECT 1 FROM sqlite_schema WHERE type = 'table' AND name = '_sqlx_migrations')",
    )
    .fetch_one(&mut *connection)
    .await?;

    if has_history {
        let initialized: bool = sqlx::query_scalar(
            "SELECT EXISTS(SELECT 1 FROM _sqlx_migrations WHERE version = 1 AND success)",
        )
        .fetch_one(&mut *connection)
        .await?;
        if initialized {
            return Ok(());
        }
    }

    let tables: Vec<(String, String)> = sqlx::query_as(
        "SELECT name, sql FROM sqlite_schema
         WHERE name IN ('users', 'lists', 'tasks', 'refresh_sessions')",
    )
    .fetch_all(connection)
    .await?;

    if tables.is_empty() {
        return Ok(());
    }

    // Compare o esquema anterior com as mesmas definições que usamos para criar um banco novo.
    // Assim a adoção também confere chaves, unicidade e cascatas.
    for table in INITIAL_MIGRATION
        .split("CREATE TABLE IF NOT EXISTS ")
        .skip(1)
    {
        let (definition, _) = table
            .split_once(';')
            .expect("a definição deve terminar em ponto e vírgula");
        let name = definition
            .split_ascii_whitespace()
            .next()
            .expect("a tabela deve ter nome");
        let expected = normalized_sql(&format!("CREATE TABLE {definition}"));

        if !tables
            .iter()
            .any(|(actual_name, sql)| actual_name == name && normalized_sql(sql) == expected)
        {
            return Err(DatabaseError::IncompatibleSchema(name.to_owned()));
        }
    }

    Ok(())
}

fn normalized_sql(sql: &str) -> String {
    sql.split_ascii_whitespace()
        .collect::<String>()
        .to_ascii_lowercase()
}
