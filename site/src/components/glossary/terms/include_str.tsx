import type { GlossaryEntry } from "../Glossary"

export default {
  label: "include_str!",
  description: () => <>A macro inclui um arquivo UTF-8 como <code>&amp;'static str</code> no momento da compilação. Um caminho relativo parte do arquivo Rust em que a macro aparece. Assim, o texto de um script SQL pode ir junto com o binário.</>,
  references: [
    { label: "include_str! — documentação", href: "https://doc.rust-lang.org/std/macro.include_str.html" },
  ],
} satisfies GlossaryEntry
