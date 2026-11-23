import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Arc<T>",
  description: () => <><code>Arc&lt;T&gt;</code> permite que vários donos compartilhem o mesmo valor. Ele mantém uma contagem atômica de referências. O valor é descartado quando o último <code>Arc</code> que o possui é descartado.</>,
  example: () => <CodeExample language="rust">{`use std::sync::Arc;

fn main() {
    let primeiro = Arc::new(String::from("Olá"));
    let segundo = Arc::clone(&primeiro);

    assert!(Arc::ptr_eq(&primeiro, &segundo));
    drop(primeiro);
    assert_eq!(segundo.as_str(), "Olá");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>Arc::clone</code> aumenta a contagem e cria outro acesso ao mesmo valor. <code>Arc::ptr_eq</code> confirma que os dois acessos apontam para a mesma alocação.</li>
      <li><code>drop(primeiro)</code> libera um dos acessos. O texto continua disponível porque <code>segundo</code> ainda possui uma referência.</li>
      <li>A contagem atômica permite compartilhar um <code>Arc</code> entre threads quando o tipo armazenado permite esse compartilhamento.</li>
    </>
  ),
} satisfies GlossaryEntry
