import type { GlossaryEntry } from "../Glossary"

export default {
  label: "ORDER BY e desempate",
  description: () => <><code>ORDER BY</code> determina a ordem dos resultados. <code>ASC</code> indica ordem crescente. Com <code>ORDER BY name ASC, id ASC</code>, o banco ordena pelo nome e só recorre ao ID quando os nomes empatam.</>,
  references: [
    { label: "ORDER BY e desempate — documentação", href: "https://www.sqlite.org/lang_select.html#the_order_by_clause" },
  ],
} satisfies GlossaryEntry
