import type { GlossaryEntry } from "../Glossary"

export default {
  label: "TcpListener e axum::serve",
  description: () => <><code>TcpListener::bind</code> abre um endereço e uma porta para escutar conexões TCP. <code>axum::serve</code> recebe o listener e o router e atende as conexões. <code>127.0.0.1</code> é o endereço de loopback IPv4, acessível na própria máquina.</>,
  references: [
    { label: "TcpListener e axum::serve — documentação", href: "https://docs.rs/axum/latest/axum/fn.serve.html" },
  ],
} satisfies GlossaryEntry
