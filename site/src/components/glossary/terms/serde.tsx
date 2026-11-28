import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Serialize e Deserialize",
  description: () => <>O Serde usa <code>Serialize</code> para transformar valores Rust em dados de saída e <code>Deserialize</code> para ler dados e construir valores Rust. A feature <code>derive</code> permite gerar essas implementações com <code>#[derive(...)]</code>.</>,
  references: [
    { label: "Serialize e Deserialize — documentação", href: "https://serde.rs/derive.html" },
  ],
} satisfies GlossaryEntry
