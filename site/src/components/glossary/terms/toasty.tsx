import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Toasty e Db",
  description: () => <>Toasty é a camada de acesso ao banco. <code>Db</code> é o identificador usado para executar consultas. Quando um tipo de linha usa <code>#[derive(toasty::Model)]</code>, o modelo gerado fornece operações como <code>create()</code> e campos tipados para montar consultas.</>,
  references: [
    { label: "Toasty e Db — documentação", href: "https://github.com/tokio-rs/toasty/tree/674e77a4547a353aee67f8635dd2f3f496d267c5" },
    { label: "Modelo Toasty no código-fonte", href: "https://github.com/tokio-rs/toasty/tree/674e77a4547a353aee67f8635dd2f3f496d267c5/examples" },
  ],
} satisfies GlossaryEntry
