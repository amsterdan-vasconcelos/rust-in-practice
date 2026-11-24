import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Crate",
  description: () => <>Uma crate é uma unidade de compilação do Rust. No Cargo, um executável costuma ter <code>src/main.rs</code> como raiz e uma biblioteca costuma ter <code>src/lib.rs</code>. O prefixo <code>crate::</code> começa na raiz da crate atual.</>,
  example: () => <CodeExample language="rust">{`mod saudacao {
    pub fn mensagem() -> &'static str {
        "Olá"
    }
}

fn main() {
    let texto = crate::saudacao::mensagem();
    println!("{texto}");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>crate::saudacao::mensagem</code> parte da raiz, entra no módulo <code>saudacao</code> e encontra a função <code>mensagem</code>.</li>
    </>
  ),
  references: [
    {
      label: "Pacotes e crates no Rust Book",
      href: "https://doc.rust-lang.org/book/ch07-01-packages-and-crates.html",
    },
    {
      label: "Caminhos começando com crate::",
      href: "https://doc.rust-lang.org/reference/paths.html#r-paths.qualifiers.crate",
    },
  ],
} satisfies GlossaryEntry
