import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "JSON",
  description: () => <>JSON é um formato textual para representar dados estruturados. Pode ser usado em arquivos de configuração, mensagens entre programas e requisições HTTP.</>,
  example: () => <CodeExample language="json">{`{
  "nome": "Ana",
  "ativo": true,
  "pontos": 12,
  "idiomas": ["pt-BR", "en"],
  "apelido": null
}`}</CodeExample>,
  steps: () => (
    <>
      <li>O exemplo é um objeto. Cada chave tem aspas duplas e está associada a um valor.</li>
      <li><code>idiomas</code> é uma lista de strings. <code>null</code> é um valor explícito que pode representar ausência, conforme o significado definido pelo programa.</li>
    </>
  ),
  references: [
    {
      label: "RFC 8259, sintaxe dos valores JSON",
      href: "https://www.rfc-editor.org/rfc/rfc8259.html#section-3",
    },
  ],
} satisfies GlossaryEntry
