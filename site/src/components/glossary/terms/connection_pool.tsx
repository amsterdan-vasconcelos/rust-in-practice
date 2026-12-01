import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Pool de conexões",
  description: () => <>Um pool abre e reaproveita conexões com o banco. Quando uma operação termina, a vaga fica disponível para outra. O tamanho máximo limita quantas conexões o processo mantém e o prazo de aquisição limita a espera de quem ainda precisa de uma.</>,
  references: [
    { label: "Pool no SQLx", href: "https://docs.rs/sqlx/0.9.1/sqlx/struct.Pool.html" },
  ],
} satisfies GlossaryEntry
