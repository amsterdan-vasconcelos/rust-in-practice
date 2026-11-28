import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Esquema e migrações",
  description: () => <>O esquema define tabelas, colunas e restrições do banco. Uma migração altera esse esquema em uma ordem planejada. Por exemplo, um script cria uma tabela e um script posterior cria um índice sobre suas colunas.</>,
  references: [
    { label: "Esquema e migrações — documentação", href: "https://www.sqlite.org/lang_createtable.html" },
    { label: "CREATE INDEX", href: "https://www.sqlite.org/lang_createindex.html" },
  ],
} satisfies GlossaryEntry
