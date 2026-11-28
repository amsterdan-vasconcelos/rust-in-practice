import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Transação, commit e rollback",
  description: () => <>Uma transação agrupa operações que precisam ser aplicadas juntas. <code>COMMIT</code> confirma as mudanças. <code>ROLLBACK</code> cancela as mudanças pendentes. Isso permite validar o resultado de uma escrita antes de confirmá-la.</>,
  references: [
    { label: "Transação, commit e rollback — documentação", href: "https://www.sqlite.org/lang_transaction.html" },
  ],
} satisfies GlossaryEntry
