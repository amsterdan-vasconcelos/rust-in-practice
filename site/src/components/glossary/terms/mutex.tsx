import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Mutex<T>",
  description: () => <>Um <code>Mutex&lt;T&gt;</code> protege um valor para que apenas um acesso à área protegida aconteça por vez. No <code>Mutex</code> da biblioteca padrão, <code>lock()</code> espera até conseguir adquirir o bloqueio e devolve um guard quando tem sucesso.</>,
  example: () => <CodeExample language="rust">{`use std::sync::Mutex;

fn main() {
    let contador = Mutex::new(0);

    {
        let mut guard = contador.lock().unwrap();
        *guard += 1;
    }

    assert_eq!(*contador.lock().unwrap(), 1);
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>*guard</code> acessa o valor protegido. O exemplo usa o guard mutável para incrementar o contador.</li>
      <li>Quando <code>guard</code> sai de escopo, seu descarte libera o bloqueio. A aquisição seguinte consegue ler o contador atualizado.</li>
    </>
  ),
} satisfies GlossaryEntry
