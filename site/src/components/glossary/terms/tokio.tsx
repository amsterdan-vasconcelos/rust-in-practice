import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Runtime do Tokio",
  description: () => <>O runtime do Tokio executa código assíncrono. <code>#[tokio::test]</code> prepara esse runtime para uma função de teste <code>async</code>. <code>#[tokio::main]</code> pode fazer o mesmo para o ponto de entrada de um binário.</>,
  references: [
    { label: "Runtime do Tokio — documentação", href: "https://docs.rs/tokio/1/tokio/attr.test.html" },
    { label: "Atributo tokio::main", href: "https://docs.rs/tokio/1/tokio/attr.main.html" },
  ],
} satisfies GlossaryEntry
