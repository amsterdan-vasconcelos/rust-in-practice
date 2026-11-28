import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Métodos e status HTTP",
  description: () => <>O método expressa a operação desejada, por exemplo <code>GET</code> para consultar ou <code>DELETE</code> para pedir a remoção. O status informa o resultado. <code>201</code> indica criação, <code>204</code> indica sucesso sem conteúdo e <code>404</code> indica recurso não encontrado.</>,
  references: [
    { label: "Métodos e status HTTP — documentação", href: "https://www.rfc-editor.org/rfc/rfc9110.html#section-9" },
    { label: "Códigos de status HTTP", href: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15" },
  ],
} satisfies GlossaryEntry
