use toasty::{Db, sql};

pub async fn open_database(path: &str) -> Result<Db, String> {
    let mut database = Db::builder()
        .models(toasty::models!(crate::*))
        .connect(&format!("turso:{path}"))
        .await
        .map_err(|error| format!("não foi possível abrir o banco {path}: {error}"))?;

    sql::statement(include_str!("schema.sql"))
        .exec(&mut database)
        .await
        .map_err(|error| {
            format!("não foi possível criar a tabela de tarefas em {path}: {error}")
        })?;

    Ok(database)
}
