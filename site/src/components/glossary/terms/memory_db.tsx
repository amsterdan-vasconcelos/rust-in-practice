import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Banco em memória",
  description: () => <>O caminho especial <code>:memory:</code> abre um banco sem arquivo persistente. É útil em testes que precisam executar o SQL real com dados isolados. As conexões e a forma de compartilhamento definem por quanto tempo os dados daquele banco continuam disponíveis.</>,
  references: [
    { label: "Banco em memória — documentação", href: "https://www.sqlite.org/inmemorydb.html" },
  ],
} satisfies GlossaryEntry
