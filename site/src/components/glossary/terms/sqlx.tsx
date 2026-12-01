import type { GlossaryEntry } from "../Glossary"

export default {
  label: "SQLx",
  description: () => <>Biblioteca Rust para enviar SQL ao banco de forma assíncrona. <code>query</code> devolve linhas que você pode ler por coluna. <code>query_as</code> transforma a linha em um tipo que implementa <code>FromRow</code>. Vincule entradas com <code>bind</code> para manter os valores separados do texto SQL.</>,
  references: [
    { label: "Mapeamento de linhas no SQLx", href: "https://docs.rs/sqlx/0.9.1/sqlx/fn.query_as.html" },
  ],
} satisfies GlossaryEntry
