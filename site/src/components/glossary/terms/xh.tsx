import type { GlossaryEntry } from "../Glossary"

export default {
  label: "xh",
  description: () => <>O <code>xh</code> envia requisições HTTP pelo terminal. Você pode indicar o método, a URL e os dados, como <code>xh POST :3000/tasks name=Estudar</code>. Use <code>--headers</code> para ver os cabeçalhos da resposta ou <code>--print=hb</code> para ver cabeçalhos e corpo.</>,
  references: [
    { label: "xh — documentação", href: "https://github.com/ducaale/xh#usage" },
  ],
} satisfies GlossaryEntry
