import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Repositório em memória",
  description: () => <>Uma implementação de teste cumpre o mesmo contrato do repositório real e guarda dados em memória. O teste controla as entradas, pode simular falhas e verifica o comportamento do caso de uso sem abrir um banco.</>,
  references: [
    { label: "Repositório em memória — documentação", href: "https://doc.rust-lang.org/book/ch15-05-interior-mutability.html#a-use-case-for-interior-mutability-mock-objects" },
  ],
} satisfies GlossaryEntry
