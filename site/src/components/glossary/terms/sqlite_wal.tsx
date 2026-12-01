import type { GlossaryEntry } from "../Glossary"

export default {
  label: "WAL do SQLite",
  description: () => <>No modo write-ahead log, o SQLite escreve as alterações em um log separado antes de integrá-las ao arquivo principal. Isso permite que consultas leiam uma versão consistente enquanto outra conexão escreve. Só um escritor avança de cada vez.</>,
  references: [
    { label: "WAL e concorrência no SQLite", href: "https://www.sqlite.org/wal.html#concurrency" },
  ],
} satisfies GlossaryEntry
