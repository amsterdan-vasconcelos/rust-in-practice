import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Caminho e query string",
  description: () => <>Em <code>/lists/42/tasks?limit=2&amp;offset=0</code>, o caminho identifica o recurso. A query string começa após <code>?</code> e, nesse exemplo, parametriza a consulta. No Axum, <code>Path</code> e <code>Query</code> leem essas partes separadamente.</>,
  references: [
    { label: "Caminho e query string — documentação", href: "https://www.rfc-editor.org/rfc/rfc3986.html#section-3" },
  ],
} satisfies GlossaryEntry
