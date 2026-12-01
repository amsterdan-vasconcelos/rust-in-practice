import type { GlossaryEntry } from "../Glossary"

export default {
  label: "OpenAPI",
  description: () => <>Um documento OpenAPI descreve as operações HTTP, os parâmetros, os corpos, os códigos de resposta e os esquemas de autenticação de uma API. Um cliente pode consultar essa descrição para saber como construir uma requisição e interpretar o resultado.</>,
  references: [
    { label: "Partes de um documento OpenAPI", href: "https://spec.openapis.org/oas/v3.1.0#openapi-object" },
  ],
} satisfies GlossaryEntry
