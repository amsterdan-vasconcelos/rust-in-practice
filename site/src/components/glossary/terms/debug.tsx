import type { GlossaryEntry } from "../Glossary"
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
} satisfies GlossaryEntry
