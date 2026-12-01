import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Refresh token",
  description: () => <>É uma credencial usada para pedir um novo token de acesso. Quando há rotação, a renovação emite um refresh token novo e invalida o anterior. Em um sistema com sessões persistidas, o servidor pode guardar um hash e comparar o hash da credencial apresentada.</>,
  references: [
    { label: "Papel do refresh token", href: "https://www.rfc-editor.org/rfc/rfc6749.html#section-1.5" },
  ],
} satisfies GlossaryEntry
