import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Cargo.lock e target/",
  description: () => <><code>Cargo.lock</code> registra as versões de dependências que o Cargo resolveu para o projeto. Por padrão, <code>target/</code> contém os artefatos da compilação, como binários e arquivos intermediários.</>,
  references: [
    { label: "Cargo.lock e target/ — documentação", href: "https://doc.rust-lang.org/cargo/reference/build-cache.html" },
    { label: "Cargo.toml e Cargo.lock", href: "https://doc.rust-lang.org/cargo/guide/cargo-toml-vs-cargo-lock.html" },
  ],
} satisfies GlossaryEntry
