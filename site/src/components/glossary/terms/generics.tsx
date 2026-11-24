import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Genéricos",
  description: () => <>Um parâmetro de tipo permite escrever uma estrutura ou função que funciona com tipos diferentes. Uma restrição como <code>T: Display</code> declara a capacidade que o tipo precisa oferecer para certa operação.</>,
  example: () => <CodeExample language="rust">{`use std::fmt;

struct Caixa<T> {
    valor: T,
}

impl<T> Caixa<T> {
    fn new(valor: T) -> Self {
        Self { valor }
    }
}

impl<T: fmt::Display> fmt::Display for Caixa<T> {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        fmt::Display::fmt(&self.valor, f)
    }
}

fn main() {
    let numero = Caixa::new(42);
    let texto = Caixa::new(String::from("Olá"));

    assert_eq!(numero.to_string(), "42");
    assert_eq!(texto.to_string(), "Olá");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>T</code> representa o tipo do campo <code>valor</code>. O compilador deduz esse tipo pelo argumento recebido em <code>Caixa::new</code>.</li>
      <li><code>new</code> aceita qualquer <code>T</code>. Para implementar <code>Display</code> na caixa, escrevemos <code>T: fmt::Display</code>. Assim podemos chamar <code>Display::fmt</code> para formatar o valor guardado.</li>
      <li>Os tipos concretos são <code>Caixa&lt;i32&gt;</code> e <code>Caixa&lt;String&gt;</code>. Os dois valores guardados implementam <code>Display</code>, então a mesma implementação serve para as duas caixas. Ambas ganham <code>.to_string()</code> pela implementação genérica de <code>ToString</code>.</li>
    </>
  ),
  references: [
    {
      label: "Tipos genéricos no Rust Book",
      href: "https://doc.rust-lang.org/book/ch10-01-syntax.html",
    },
    {
      label: "Restrições de traits no Rust Book",
      href: "https://doc.rust-lang.org/book/ch10-02-traits.html#trait-bound-syntax",
    },
  ],
} satisfies GlossaryEntry
