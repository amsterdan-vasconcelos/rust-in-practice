import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Argon2id",
  description: () => <>Argon2id deriva um hash de senha usando memória, tempo e um salt aleatório. O texto no formato PHC guarda o algoritmo, os parâmetros, o salt e o resultado. Ao receber uma tentativa de login, recalcule o resultado com os parâmetros armazenados e compare com o hash.</>,
  references: [
    { label: "Verificação de senha com Argon2", href: "https://docs.rs/argon2/0.5.3/argon2/#password-hashing" },
  ],
} satisfies GlossaryEntry
