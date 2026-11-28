import type { GlossaryEntry } from "../Glossary"

export default {
  label: "RETURNING",
  description: () => <>A cláusula <code>RETURNING</code> devolve campos das linhas afetadas por <code>INSERT</code>, <code>UPDATE</code> ou <code>DELETE</code>. Em um <code>UPDATE</code> por ID, o resultado pode ser usado para reconstruir o registro atualizado.</>,
  references: [
    { label: "RETURNING — documentação", href: "https://www.sqlite.org/lang_returning.html" },
  ],
} satisfies GlossaryEntry
