import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "let … else",
  description: () => <><code>let Some(valor) = entrada else &#123; return; &#125;;</code> extrai <code>valor</code> e o deixa disponível no restante do bloco. Se o padrão falhar, o bloco de <code>else</code> precisa sair daquele fluxo, por exemplo com <code>return</code>.</>,
  example: () => <CodeExample language="rust">{`fn first_length(words: &[String]) -> usize {
    let Some(first) = words.first() else {
        return 0;
    };

    first.len()
}

fn main() {
    assert_eq!(first_length(&[]), 0);
    assert_eq!(first_length(&[String::from("Rust")]), 4);
}`}</CodeExample>,
  references: [
    { label: "let … else — documentação", href: "https://doc.rust-lang.org/reference/statements.html#let-statements" },
  ],
} satisfies GlossaryEntry
