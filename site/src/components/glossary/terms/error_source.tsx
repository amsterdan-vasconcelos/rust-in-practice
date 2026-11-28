import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Cadeia de causas de um erro",
  description: () => <><code>Error::source</code> permite a um erro indicar outro erro que o causou. Ao percorrer a cadeia, um adaptador pode encontrar a causa do driver e decidir se deve traduzi-la para um erro específico da aplicação.</>,
  example: () => <CodeExample language="rust">{`use std::{error::Error, fmt};

#[derive(Debug)]
struct ReadError(std::io::Error);

impl fmt::Display for ReadError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "falha de leitura")
    }
}

impl Error for ReadError {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        Some(&self.0)
    }
}

fn main() {
    let error = ReadError(std::io::Error::from(std::io::ErrorKind::NotFound));
    assert!(error.source().is_some());
}`}</CodeExample>,
  references: [
    { label: "Cadeia de causas de um erro — documentação", href: "https://doc.rust-lang.org/std/error/trait.Error.html#method.source" },
  ],
} satisfies GlossaryEntry
