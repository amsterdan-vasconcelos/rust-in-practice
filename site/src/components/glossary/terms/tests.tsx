import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Testes e asserções",
  description: () => <><code>#[test]</code> marca uma função de teste. <code>assert!</code> exige uma condição verdadeira, <code>assert_eq!</code> compara valores e <code>matches!</code> informa se um valor corresponde a um padrão. Uma asserção que falha faz o teste falhar.</>,
  references: [
    { label: "Testes e asserções — documentação", href: "https://doc.rust-lang.org/book/ch11-01-writing-tests.html" },
  ],
} satisfies GlossaryEntry
