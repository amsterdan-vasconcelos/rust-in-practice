use std::{
    io,
    sync::{Arc, Mutex, Once},
};
use tracing_subscriber::EnvFilter;

#[derive(Clone, Default)]
pub(super) struct LogOutput(Arc<Mutex<Vec<u8>>>);

impl io::Write for LogOutput {
    fn write(&mut self, bytes: &[u8]) -> io::Result<usize> {
        self.0
            .lock()
            .expect("o buffer de logs deveria estar disponível")
            .extend_from_slice(bytes);
        Ok(bytes.len())
    }

    fn flush(&mut self) -> io::Result<()> {
        Ok(())
    }
}

impl LogOutput {
    pub(super) fn text(&self) -> String {
        String::from_utf8(
            self.0
                .lock()
                .expect("o buffer deveria estar disponível")
                .clone(),
        )
        .expect("os logs deveriam ser UTF-8")
    }
}

pub(super) fn subscriber(
    output: LogOutput,
    directives: &str,
) -> impl tracing::Subscriber + Send + Sync {
    initialize_test_tracing();

    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::try_new(directives).expect("o filtro deveria ser válido"))
        .with_ansi(false)
        .without_time()
        .with_writer(move || output.clone())
        .finish()
}

fn initialize_test_tracing() {
    static INITIALIZE: Once = Once::new();

    INITIALIZE.call_once(|| {
        // O registry global é silencioso e mantém os callsites ativos quando outros
        // testes em paralelo emitem eventos fora dos subscribers locais de captura.
        tracing::subscriber::set_global_default(tracing_subscriber::registry())
            .expect("o subscriber global de testes deveria ser inicializado uma única vez");
    });
}
