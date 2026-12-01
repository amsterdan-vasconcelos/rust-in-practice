import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Migração de banco",
  description: () => <>Uma migração versionada muda o esquema em um passo identificável. O histórico gravado no banco permite que o servidor aplique os passos pendentes na ordem e confira o que já foi executado.</>,
  references: [
    { label: "Migrações incorporadas com SQLx", href: "https://docs.rs/sqlx/0.9.1/sqlx/macro.migrate.html" },
  ],
} satisfies GlossaryEntry
