import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "From e Into",
  description: () => <><code>From</code> define uma conversão de um tipo de origem para um tipo de destino. <code>Into</code> expressa a mesma conversão a partir do valor de origem.</>,
  example: () => <CodeExample language="rust">{`#[derive(Debug, PartialEq)]
struct Ponto {
    x: i32,
    y: i32,
}

impl From<(i32, i32)> for Ponto {
    fn from((x, y): (i32, i32)) -> Self {
        Self { x, y }
    }
}

fn main() {
    let explicito = Ponto::from((2, 3));
    let inferido: Ponto = (2, 3).into();

    assert_eq!(explicito, inferido);
}`}</CodeExample>,
  steps: () => (
    <>
      <li>Leia <code>From&lt;(i32, i32)&gt; for Ponto</code> como “um <code>Ponto</code> pode ser construído a partir de uma tupla de dois inteiros”. Dentro desse <code>impl</code>, <code>Self</code> é <code>Ponto</code>.</li>
      <li>A biblioteca padrão fornece <code>Into&lt;U&gt;</code> para <code>T</code> quando <code>U</code> implementa <code>From&lt;T&gt;</code>. Por isso, implementar <code>From</code> torna disponível o <code>.into()</code> correspondente.</li>
      <li>Em <code>let inferido: Ponto</code>, a anotação mostra ao compilador qual tipo a chamada <code>.into()</code> deve produzir.</li>
    </>
  ),
  implementation: () => (
    <TraitImplementation
      title="Implementação genérica de Into"
      source="https://doc.rust-lang.org/src/core/convert/mod.rs.html#769"
      code={`impl<T, U> Into<U> for T
where
    U: From<T>,
{
    fn into(self) -> U {
        U::from(self)
    }
}`}
    >
      Essa versão omite os qualificadores <code>const</code> da biblioteca padrão. No exemplo
      acima, <code>T</code> é <code>(i32, i32)</code> e <code>U</code> é <code>Ponto</code>.
      A chamada <code>(2, 3).into()</code> chega a <code>Ponto::from((2, 3))</code> por essa regra.
    </TraitImplementation>
  ),
  references: [
    {
      label: "Trait From",
      href: "https://doc.rust-lang.org/std/convert/trait.From.html",
    },
    {
      label: "Trait Into",
      href: "https://doc.rust-lang.org/std/convert/trait.Into.html",
    },
  ],
} satisfies GlossaryEntry
