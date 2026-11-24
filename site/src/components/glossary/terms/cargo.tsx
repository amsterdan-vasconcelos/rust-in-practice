import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Cargo e Cargo.toml",
  description: () => <>Cargo é a ferramenta que gerencia projetos Rust. O arquivo <code>Cargo.toml</code> é o manifesto. Ele declara informações do pacote, como nome, versão, edição do Rust e dependências.</>,
  example: () => <CodeExample language="bash">{`cargo run
cargo test`}</CodeExample>,
  steps: () => (
    <>
      <li><code>cargo run</code> compila e executa um programa do pacote.</li>
      <li><code>cargo test</code> compila e executa os testes do pacote.</li>
    </>
  ),
  references: [
    {
      label: "O manifesto Cargo.toml no Cargo Book",
      href: "https://doc.rust-lang.org/cargo/reference/manifest.html",
    },
  ],
} satisfies GlossaryEntry
