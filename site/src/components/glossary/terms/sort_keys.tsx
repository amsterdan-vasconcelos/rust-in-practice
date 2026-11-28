import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Ordenação por chave",
  description: () => <><code>sort_by_key</code> ordena a coleção pela chave calculada para cada item. Uma tupla como <code>(nome, id)</code> ordena primeiro pelo nome e usa o ID como desempate.</>,
  example: () => <CodeExample language="rust">{`fn main() {
    let mut items = [("B", 1), ("A", 2), ("A", 1)];
    items.sort_by_key(|&(name, id)| (name, id));

    assert_eq!(items, [("A", 1), ("A", 2), ("B", 1)]);
}`}</CodeExample>,
  references: [
    { label: "Ordenação por chave — documentação", href: "https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by_key" },
  ],
} satisfies GlossaryEntry
