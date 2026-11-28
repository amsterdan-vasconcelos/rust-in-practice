import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Validação de domínio",
  description: () => <>Um tipo pode concentrar uma regra, como aceitar apenas nomes não vazios. A construção valida a entrada uma vez. Com os campos privados, quem recebe um valor já construído pode usar a regra como garantia.</>,
  references: [
    { label: "Validação de domínio — documentação", href: "https://doc.rust-lang.org/book/ch09-03-to-panic-or-not-to-panic.html#creating-custom-types-for-validation" },
  ],
} satisfies GlossaryEntry
