use std::{path::Path, process::Command};
use tempfile::TempDir;

pub const TEST_JWT_SECRET: &str =
    "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f";

pub struct TestDirectory(TempDir);

impl TestDirectory {
    pub fn new() -> Self {
        let directory = tempfile::Builder::new()
            .prefix("todo-startup-")
            .tempdir()
            .expect("o diretório de teste deveria ser criado");
        Self(directory)
    }

    pub fn path(&self) -> &Path {
        self.0.path()
    }

    pub fn command(&self) -> Command {
        let mut command = Command::new(env!("CARGO_BIN_EXE_todo-api"));
        command.current_dir(self.path());
        for variable in [
            "API_BIND_ADDRESS",
            "API_ALLOWED_HOSTS",
            "DATABASE_PATH",
            "CORS_ALLOWED_ORIGINS",
            "RUST_LOG",
        ] {
            command.env_remove(variable);
        }
        command.env("JWT_SECRET", TEST_JWT_SECRET);
        command
    }
}
