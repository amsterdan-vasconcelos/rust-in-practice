import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Debug",
  description: () => <>A trait <code>Debug</code> define uma representação para inspecionar um valor durante o desenvolvimento. É possível gerar uma implementação com <code>#[derive(Debug)]</code> ou escrever o método <code>fmt</code> à mão.</>,
  example: () => <CodeExample language="rust">{`use std::fmt;

struct Ponto {
    x: i32,
    y: i32,
}

impl fmt::Debug for Ponto {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("Ponto")
            .field("x", &self.x)
            .field("y", &self.y)
            .finish()
    }
}

fn main() {
    let ponto = Ponto { x: 2, y: 3 };

    println!("{ponto:?}"); // Ponto { x: 2, y: 3 }
    println!("{ponto:#?}");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>fmt</code> recebe o ponto por referência e usa <code>f</code> para produzir a representação.</li>
      <li><code>debug_struct</code> define o nome mostrado. Cada chamada a <code>field</code> fornece o nome e o valor de um campo. <code>finish</code> finaliza a formatação.</li>
      <li><code>&#123;:?&#125;</code> usa a representação compacta. <code>&#123;:#?&#125;</code> pede a versão mais espaçada, que neste exemplo mostra um campo por linha.</li>
    </>
  ),
  implementation: () => (
    <TraitImplementation
      title="Debug para slices"
      source="https://doc.rust-lang.org/src/core/fmt/mod.rs.html#3126"
      code={`impl<T: Debug> Debug for [T] {
    fn fmt(&self, f: &mut Formatter<'_>) -> Result {
        f.debug_list().entries(self.iter()).finish()
    }
}`}
    >
      A biblioteca padrão monta uma lista para exibir um slice, como <code>[2, 3]</code>.
      <code>entries(self.iter())</code> percorre os elementos e usa a implementação de
      <code>Debug</code> de cada um. É por isso que o <code>impl</code> exige <code>T: Debug</code>.
    </TraitImplementation>
  ),
  references: [
    {
      label: "Trait Debug na biblioteca padrão",
      href: "https://doc.rust-lang.org/std/fmt/trait.Debug.html",
    },
  ],
} satisfies GlossaryEntry
