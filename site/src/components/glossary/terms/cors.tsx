import type { GlossaryEntry } from "../Glossary"

export default {
  label: "CORS",
  description: () => <>CORS é o conjunto de cabeçalhos com que um servidor diz ao navegador quais origens podem acessar uma resposta. Uma origem combina esquema, host e porta. O navegador pode enviar um pedido OPTIONS antes da chamada para perguntar quais métodos e cabeçalhos estão autorizados.</>,
  references: [
    { label: "Protocolo CORS na especificação Fetch", href: "https://fetch.spec.whatwg.org/#http-cors-protocol" },
  ],
} satisfies GlossaryEntry
