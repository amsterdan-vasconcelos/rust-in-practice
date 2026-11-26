mod app;
mod app_state;
mod config;
mod features;
mod infra;
mod openapi;
mod shared;
mod startup;

use std::{ffi::OsStr, process::ExitCode};

fn main() -> ExitCode {
    let mut arguments = std::env::args_os().skip(1);
    match arguments.next().as_deref() {
        None => {}
        Some(command) if command == OsStr::new("export-openapi") => {
            return openapi::run(arguments);
        }
        Some(_) => {
            eprintln!("argumento desconhecido\nuso: todo-api [export-openapi <arquivo>]");
            return ExitCode::FAILURE;
        }
    }

    match startup::run() {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("{}", error.report());
            ExitCode::FAILURE
        }
    }
}
