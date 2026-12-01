import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Option::map_or()",
  description: () => <><code>map_or</code> recebe um valor padrão e uma função. Se o <code>Option</code> for <code>Some</code>, a função recebe seu conteúdo e produz o resultado. Se for <code>None</code>, o método devolve o padrão. O padrão e o resultado da função têm o mesmo tipo.</>,
  references: [
    { label: "map_or na biblioteca padrão do Rust", href: "https://doc.rust-lang.org/std/option/enum.Option.html#method.map_or" },
  ],
} satisfies GlossaryEntry
