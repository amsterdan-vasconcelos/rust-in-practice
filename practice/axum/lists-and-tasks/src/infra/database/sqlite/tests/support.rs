use std::path::PathBuf;

use uuid::Uuid;

pub struct TemporaryDatabase {
    directory: PathBuf,
}

impl TemporaryDatabase {
    pub fn new() -> Self {
        let directory =
            std::env::temp_dir().join(format!("lists-and-tasks-test-{}", Uuid::new_v4()));
        std::fs::create_dir(&directory).expect("a pasta temporária deveria ser criada");
        Self { directory }
    }

    pub fn path(&self) -> String {
        self.directory
            .join("test.db")
            .to_str()
            .expect("o caminho deveria conter texto válido")
            .to_owned()
    }
}

impl Drop for TemporaryDatabase {
    fn drop(&mut self) {
        // Limpeza também ao encerrar um teste com panic, sem provocar um segundo panic.
        let _ = std::fs::remove_dir_all(&self.directory);
    }
}
