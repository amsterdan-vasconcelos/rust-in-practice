import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Shadowing",
  description: () => <>Shadowing acontece quando um novo <code>let</code> declara uma variável com o mesmo nome de outra. A nova declaração pode ter outro tipo. A partir dela, o nome se refere à nova variável.</>,
  example: () => <CodeExample language="rust">{`fn main() {
    let quantidade = "42";
    let quantidade: u32 = quantidade.parse().expect("número inteiro");

    assert_eq!(quantidade + 1, 43);
}`}</CodeExample>,
  steps: () => (
    <>
      <li>No lado direito do segundo <code>let</code>, <code>quantidade</code> ainda é o texto do primeiro <code>let</code>. Depois da declaração, o nome passa a identificar o número convertido.</li>
    </>
  ),
  references: [
    {
      label: "Shadowing no Rust Book",
      href: "https://doc.rust-lang.org/book/ch03-01-variables-and-mutability.html#shadowing",
    },
  ],
} satisfies GlossaryEntry
