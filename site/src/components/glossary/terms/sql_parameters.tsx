import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Parâmetros SQL e linhas afetadas",
  description: () => <>Um marcador como <code>?1</code> recebe um valor com <code>bind</code>. O SQL fica separado dos dados. Em um <code>UPDATE</code> ou <code>DELETE</code> por ID, a contagem de linhas afetadas ajuda a distinguir uma operação aplicada de um ID ausente.</>,
  references: [
    { label: "Parâmetros SQL e linhas afetadas — documentação", href: "https://www.sqlite.org/lang_expr.html#parameters" },
    { label: "Contagem de linhas afetadas", href: "https://www.sqlite.org/c3ref/changes.html" },
  ],
} satisfies GlossaryEntry
