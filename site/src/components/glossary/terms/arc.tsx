import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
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
  implementation: () => (
    <TraitImplementation
      title="Clone para Arc<T, A>"
      source="https://doc.rust-lang.org/src/alloc/sync.rs.html#2504"
      code={`impl<T: ?Sized, A: AllocatorClone> Clone for Arc<T, A> {
    fn clone(&self) -> Arc<T, A> {
        let old_size = self.inner().strong.fetch_add(1, Relaxed);

        // Checagem do limite da contagem omitida.

        unsafe { Self::from_inner_in(self.ptr, self.alloc.clone()) }
    }
}`}
    >
      <code>fetch_add(1, Relaxed)</code> incrementa a contagem de donos de forma atômica.
      Depois de verificar o limite da contagem, o método constrói outro <code>Arc</code> com o mesmo
      ponteiro <code>self.ptr</code>. No exemplo acima, a <code>String</code> continua na
      mesma alocação. O parâmetro <code>A</code> é o tipo do alocador.
    </TraitImplementation>
  ),
  references: [
    {
      label: "Arc na biblioteca padrão",
      href: "https://doc.rust-lang.org/std/sync/struct.Arc.html#cloning-references",
    },
  ],
} satisfies GlossaryEntry
