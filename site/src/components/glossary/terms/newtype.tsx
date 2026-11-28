import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Newtype",
  description: () => <>O padrão newtype envolve um valor em uma estrutura com um único campo, como <code>struct ListId(Uuid)</code>. Cada invólucro é um tipo próprio. Um campo privado permite controlar a criação do valor e impedir que o chamador ignore a validação.</>,
  references: [
    { label: "Newtype — documentação", href: "https://doc.rust-lang.org/book/ch20-03-advanced-types.html#type-safety-and-abstraction-with-the-newtype-pattern" },
  ],
} satisfies GlossaryEntry
