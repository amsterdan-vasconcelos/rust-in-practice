import type { GlossaryEntry } from "../Glossary"

export default {
  label: "Vec<T>",
  description: () => <><code>Vec&lt;T&gt;</code> guarda uma sequência ordenada de elementos do mesmo tipo e pode crescer. <code>push</code> acrescenta um elemento, <code>len</code> conta os elementos e <code>retain</code> mantém só os que passam pelo predicado.</>,
  references: [
    { label: "Vec<T> — documentação", href: "https://doc.rust-lang.org/std/vec/struct.Vec.html" },
  ],
} satisfies GlossaryEntry
