import type { GlossaryEntry } from "../Glossary"

export default {
  label: "UUID",
  description: () => <>Um UUID é um identificador de 128 bits. <code>Uuid::new_v4()</code> gera um ID aleatório quando a feature <code>v4</code> está ativa. <code>Uuid::parse_str</code> lê o ID a partir do texto e pode falhar.</>,
  references: [
    { label: "UUID — documentação", href: "https://docs.rs/uuid/1/uuid/struct.Uuid.html#method.new_v4" },
  ],
} satisfies GlossaryEntry
