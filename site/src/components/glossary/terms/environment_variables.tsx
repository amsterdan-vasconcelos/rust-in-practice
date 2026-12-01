import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Variáveis de ambiente",
  description: () => <>São pares de nome e valor recebidos pelo processo, como <code>RUST_LOG=info</code>. O programa pode ler e validar esses valores antes de iniciar. Um arquivo .env é uma forma local de armazenar entradas quando a aplicação oferece um carregador para esse formato.</>,
  references: [
    { label: "Leitura de variáveis em Rust", href: "https://doc.rust-lang.org/std/env/fn.var.html" },
  ],
} satisfies GlossaryEntry
