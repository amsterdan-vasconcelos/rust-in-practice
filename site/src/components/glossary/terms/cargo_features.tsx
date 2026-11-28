import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Features e dependências do Cargo",
  description: () => <>Uma feature ativa recursos opcionais de uma dependência. Declare os nomes em <code>features</code> no manifesto e use <code>default-features = false</code> se quiser desativar os recursos padrão. <code>[dev-dependencies]</code> separa dependências usadas em testes, exemplos e benchmarks.</>,
  references: [
    { label: "Features e dependências do Cargo — documentação", href: "https://doc.rust-lang.org/cargo/reference/features.html" },
    { label: "Dependências de desenvolvimento", href: "https://doc.rust-lang.org/cargo/reference/specifying-dependencies.html#development-dependencies" },
  ],
} satisfies GlossaryEntry
