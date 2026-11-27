import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "thiserror",
  description: () => <>A crate <code>thiserror</code> fornece uma macro de derivação para tipos de erro. Durante a compilação, <code>#[derive(thiserror::Error)]</code> gera a implementação de <code>std::error::Error</code> e usa as mensagens de <code>#[error(...)]</code> para gerar <code>std::fmt::Display</code>. Você pode implementar as mesmas traits à mão com a biblioteca padrão. Com a macro, basta declarar as variantes e suas mensagens.</>,
  example: () => <CodeExample language="rust">{`#[derive(Debug, thiserror::Error)]
enum InputError {
    #[error("o campo é obrigatório")]
    Empty,

    #[error("o campo aceita até {0} caracteres")]
    TooLong(usize),
}

fn main() {
    assert_eq!(InputError::Empty.to_string(), "o campo é obrigatório");

    let error = InputError::TooLong(100);

    assert_eq!(error.to_string(), "o campo aceita até 100 caracteres");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>Debug</code> vem de uma derivação separada. A trait <code>Error</code> da biblioteca padrão exige <code>Debug</code> e <code>Display</code>.</li>
      <li>O <code>fmt</code> gerado escolhe a mensagem da variante. Em <code>TooLong(100)</code>, o <code>&#123;0&#125;</code> representa o primeiro campo da variante. <code>to_string()</code> usa essa implementação de <code>Display</code>.</li>
    </>
  ),
  implementation: () => (
    <TraitImplementation
      title="Display e Error escritos à mão"
      source="https://docs.rs/crate/thiserror-impl/2.0.21/source/src/expand.rs"
      code={`use std::{error::Error, fmt};

#[derive(Debug)]
enum InputError {
    Empty,
    TooLong(usize),
}

impl fmt::Display for InputError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Empty => f.write_str("o campo é obrigatório"),
            Self::TooLong(limit) => write!(f, "o campo aceita até {limit} caracteres"),
        }
    }
}

impl Error for InputError {}`}
    >
      Este é o equivalente didático para o exemplo acima. O <code>match</code> em <code>fmt</code> escreve a
      mensagem de cada variante. O bloco de <code>Error</code> pode ficar vazio porque o tipo não carrega
      outro erro como causa e usa a implementação padrão de <code>source()</code>, que retorna <code>None</code>.
    </TraitImplementation>
  ),
  references: [
    {
      label: "Derivação de Error e Display na documentação de thiserror",
      href: "https://docs.rs/thiserror/2.0.21/thiserror/#details",
    },
    {
      label: "Trait Error na biblioteca padrão",
      href: "https://doc.rust-lang.org/std/error/trait.Error.html",
    },
  ],
} satisfies GlossaryEntry
