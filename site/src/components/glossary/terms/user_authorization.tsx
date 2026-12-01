import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Autorização por conta",
  description: () => <>A autenticação identifica quem fez o pedido. A autorização determina se essa identidade pode operar sobre o recurso solicitado. Uma API pode aplicar essa regra buscando o recurso pelo seu ID e pelo ID da conta autenticada na mesma consulta.</>,
  references: [
    { label: "Autorização por objeto no guia da OWASP", href: "https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/" },
  ],
} satisfies GlossaryEntry
