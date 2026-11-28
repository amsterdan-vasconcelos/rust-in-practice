import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Índice e plano de consulta",
  description: () => <>Um índice ajuda o banco a localizar e, em alguns casos, ordenar linhas por certas colunas. <code>EXPLAIN QUERY PLAN</code> descreve como o banco pretende executar a consulta, inclusive se pretende usar um índice ou ordenar separadamente.</>,
  references: [
    { label: "Índice e plano de consulta — documentação", href: "https://www.sqlite.org/eqp.html#table_and_index_scans" },
  ],
} satisfies GlossaryEntry
