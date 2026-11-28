import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Clippy",
  description: () => <>O Clippy analisa o código Rust e aponta padrões que merecem revisão, possíveis erros e simplificações. Rode <code>cargo clippy</code> e avalie a explicação de cada alerta antes de aplicar uma mudança.</>,
  references: [
    { label: "Clippy — documentação", href: "https://doc.rust-lang.org/clippy/usage.html" },
  ],
} satisfies GlossaryEntry
