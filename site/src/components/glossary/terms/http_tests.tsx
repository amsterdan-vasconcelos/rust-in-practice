import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Teste de requisição em memória",
  description: () => <>Um teste pode construir uma <code>Request</code> e passá-la ao router com <code>oneshot</code>, sem abrir uma porta. A resposta permite verificar o status, os cabeçalhos e o corpo. O corpo JSON pode ser lido e convertido em dados para comparar campos.</>,
  references: [
    { label: "Teste de requisição em memória — documentação", href: "https://docs.rs/tower/latest/tower/util/trait.ServiceExt.html#method.oneshot" },
  ],
} satisfies GlossaryEntry
