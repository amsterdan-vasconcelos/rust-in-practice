use std::{ffi::OsString, fs, io, path::Path, process::ExitCode};

use thiserror::Error;

use crate::app::router::documented_router;

#[derive(Debug, Error)]
enum ExportError {
    #[error("não foi possível serializar o OpenAPI: {0}")]
    Serialize(#[from] serde_json::Error),

    #[error("não foi possível escrever o arquivo: {0}")]
    Write(#[from] io::Error),
}

pub fn run(mut arguments: impl Iterator<Item = OsString>) -> ExitCode {
    let (Some(path), None) = (arguments.next(), arguments.next()) else {
        eprintln!("uso: todo-api export-openapi <arquivo>");
        return ExitCode::FAILURE;
    };
    let path = Path::new(&path);

    match export(path) {
        Ok(()) => {
            println!("OpenAPI exportado para {}", path.display());
            ExitCode::SUCCESS
        }
        Err(error) => {
            eprintln!("falha ao exportar para {}: {error}", path.display());
            ExitCode::FAILURE
        }
    }
}

fn export(path: &Path) -> Result<(), ExportError> {
    // A mesma composição usada pelo servidor, sem construir estado ou banco.
    let (_, document) = documented_router().split_for_parts();
    let json = document.to_pretty_json()?;
    fs::write(path, format!("{json}\n"))?;
    Ok(())
}
