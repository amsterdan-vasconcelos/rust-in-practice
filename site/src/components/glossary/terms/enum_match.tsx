import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Enum e match",
  description: () => <>Um <code>enum</code> reúne variantes de um tipo. Elas podem carregar dados. <code>match</code> examina o valor, pode extrair os campos de uma variante e exige que todos os casos possíveis estejam cobertos.</>,
  references: [
    { label: "Enum e match — documentação", href: "https://doc.rust-lang.org/book/ch06-02-match.html" },
  ],
} satisfies GlossaryEntry
