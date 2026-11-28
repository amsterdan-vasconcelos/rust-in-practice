import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Router e handlers",
  description: () => <>O router associa um caminho e um método HTTP a um handler, a função que atende a requisição. <code>merge</code> agrega as rotas de outro router. Um <code>fallback</code> trata requisições sem rota correspondente.</>,
  references: [
    { label: "Router e handlers — documentação", href: "https://docs.rs/axum/latest/axum/struct.Router.html#method.route" },
  ],
} satisfies GlossaryEntry
