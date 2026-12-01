import type { GlossaryEntry } from "../Glossary"

export default {
  label: "JWT",
  description: () => <>Um JSON Web Token transporta campos chamados claims. Um JWT assinado pode conter o ID de uma conta e a hora de expiração. O servidor verifica a assinatura e as condições exigidas antes de confiar nas claims. Os campos de um JWT assinado sem criptografia são legíveis.</>,
  references: [
    { label: "Campos padronizados de um JWT", href: "https://www.rfc-editor.org/rfc/rfc7519.html#section-4.1" },
  ],
} satisfies GlossaryEntry
