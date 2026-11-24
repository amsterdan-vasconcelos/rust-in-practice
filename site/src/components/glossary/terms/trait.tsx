import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Trait",
  description: () => <>Uma trait dá nome a um comportamento que vários tipos podem oferecer. Neste exemplo, tanto um cachorro quanto um gato podem emitir um som. Cada tipo define qual som vai produzir.</>,
  example: () => <CodeExample language="rust">{`trait EmitirSom {
    fn emitir_som(&self);
}

struct Cachorro;
struct Gato;

impl EmitirSom for Cachorro {
    fn emitir_som(&self) {
        println!("Au au!");
    }
}

impl EmitirSom for Gato {
    fn emitir_som(&self) {
        println!("Miau!");
    }
}

fn main() {
    let cachorro = Cachorro;
    let gato = Gato;

    cachorro.emitir_som();
    gato.emitir_som();
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>trait EmitirSom</code> declara o método <code>emitir_som</code>. O <code>&amp;self</code> permite chamá-lo sobre um valor emprestado.</li>
      <li><code>Cachorro</code> e <code>Gato</code> são structs sem campos. Cada bloco <code>impl</code> fornece o corpo do método para um dos tipos.</li>
      <li>A chamada tem o mesmo nome nos dois casos. O Rust usa a implementação do tipo do valor que recebeu a chamada.</li>
      <li><code>Clone</code> e <code>Debug</code> são exemplos de traits da biblioteca padrão. Em tipos compatíveis, <code>#[derive(Clone, Debug)]</code> solicita que o compilador gere essas implementações.</li>
    </>
  ),
  references: [
    {
      label: "Como definir e implementar traits no Rust Book",
      href: "https://doc.rust-lang.org/book/ch10-02-traits.html#defining-a-trait",
    },
  ],
} satisfies GlossaryEntry
