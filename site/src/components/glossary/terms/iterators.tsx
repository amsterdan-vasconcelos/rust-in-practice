import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Iteradores",
  description: () => <><code>iter()</code> empresta os elementos, <code>iter_mut()</code> permite modificá-los por empréstimo e <code>into_iter()</code> consome um vetor e entrega seus valores. <code>find</code> procura o primeiro item que atende a uma condição. <code>skip</code> e <code>take</code> delimitam os itens percorridos. <code>map</code> transforma os itens e <code>collect</code> os reúne em uma coleção ou outro tipo de destino.</>,
  example: () => <CodeExample language="rust">{`fn main() {
    let values = vec![1, 2, 3, 4];
    let page: Vec<_> = values.into_iter().skip(1).take(2).collect();

    assert_eq!(page, vec![2, 3]);
}`}</CodeExample>,
  references: [
    { label: "Iteradores — documentação", href: "https://doc.rust-lang.org/book/ch13-02-iterators.html" },
  ],
} satisfies GlossaryEntry
