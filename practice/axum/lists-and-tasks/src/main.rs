mod app;
mod app_state;
mod features;
mod infra;
mod shared;

#[tokio::main]
async fn main() -> Result<(), String> {
    if std::env::args_os().nth(1).is_some() {
        return Err("argumentos extras não são aceitos. Execute com cargo run".to_string());
    }

    let database_path = "todo.db";
    let database = infra::database::sqlite::connection::open_database(database_path)
        .await
        .map_err(|error| format!("não foi possível abrir o banco {database_path}: {error}"))?;
    let state = app_state::AppState::new(database);
    let router = app::router::router(state);

    let address = "127.0.0.1:3000";
    let listener = tokio::net::TcpListener::bind(address)
        .await
        .map_err(|error| {
            format!("não foi possível abrir a porta do servidor em {address}: {error}")
        })?;

    println!("API disponível em http://{address}");

    axum::serve(listener, router)
        .await
        .map_err(|error| format!("falha durante a execução do servidor: {error}"))?;

    Ok(())
}
