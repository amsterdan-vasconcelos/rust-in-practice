import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Closures",
  description: () => <>Uma closure é uma função escrita no ponto de uso, como <code>|item| item.id == id</code>. Ela pode acessar valores do escopo ao redor. Nesse exemplo, o código recebe <code>item</code> e usa o <code>id</code> disponível no escopo externo.</>,
  references: [
    { label: "Closures — documentação", href: "https://doc.rust-lang.org/book/ch13-01-closures.html" },
  ],
} satisfies GlossaryEntry
