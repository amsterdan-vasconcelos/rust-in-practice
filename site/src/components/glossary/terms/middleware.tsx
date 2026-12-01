import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Middleware HTTP",
  description: () => <>Uma camada que recebe a requisição antes do handler. Pode validar a identidade, acrescentar contexto ou devolver um erro imediatamente. Se encaminhar a chamada, também pode observar ou modificar a resposta no caminho de volta.</>,
  references: [
    { label: "Middleware no Axum", href: "https://docs.rs/axum/0.8.9/axum/middleware/index.html" },
  ],
} satisfies GlossaryEntry
