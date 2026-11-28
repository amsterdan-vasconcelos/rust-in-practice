import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Extratores do Axum",
  description: () => <>Extratores convertem partes da requisição em argumentos do handler. <code>Path</code> lê segmentos da rota, <code>Query</code> lê parâmetros da URL e <code>Json</code> lê o corpo. A extração pode falhar antes que o handler execute. Um argumento que consome o corpo deve ficar por último.</>,
  references: [
    { label: "Extratores do Axum — documentação", href: "https://docs.rs/axum/latest/axum/extract/index.html#the-order-of-extractors" },
  ],
} satisfies GlossaryEntry
