import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "to_string()",
  description: () => <><code>to_string()</code> é um método da trait <code>ToString</code> que devolve uma <code>String</code>. A trait <code>Display</code> define, pelo método <code>fmt</code>, como escrever a representação de um valor. A biblioteca padrão implementa <code>ToString</code> para os tipos que implementam <code>Display</code>.</>,
  example: () => <CodeExample language="rust">{`use std::fmt;

struct Temperatura(i32);

impl fmt::Display for Temperatura {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} °C", self.0)
    }
}

fn main() {
    let temperatura = Temperatura(23);
    let texto: String = temperatura.to_string();

    assert_eq!(texto, "23 °C");
    assert_eq!(format!("{temperatura}"), "23 °C");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>Display::fmt</code> escreve o número e a unidade no formatador. O padrão <code>&#123;temperatura&#125;</code> em <code>format!</code> usa essa representação.</li>
      <li><code>temperatura.to_string()</code> também produz <code>"23 °C"</code>. A implementação genérica abaixo fornece o método assim que <code>Temperatura</code> implementa <code>Display</code>.</li>
    </>
  ),
  implementation: () => (
    <TraitImplementation
      title="ToString para T: Display"
      source="https://doc.rust-lang.org/src/alloc/string.rs.html#2967"
      code={`impl<T: fmt::Display + ?Sized> ToString for T {
    fn to_string(&self) -> String {
        <Self as SpecToString>::spec_to_string(self)
    }
}`}
    >
      <code>T: fmt::Display</code> exige que o tipo implemente <code>Display</code>. A marcação{" "}
      <code>?Sized</code> aceita tipos de tamanho desconhecido em tempo de compilação, como{" "}
      <code>str</code>. <code>SpecToString</code> é um detalhe interno da biblioteca. No caminho genérico, a
      formatação definida por <code>Display::fmt</code> escreve em uma <code>String</code>.
    </TraitImplementation>
  ),
  references: [
    {
      label: "Trait ToString na biblioteca padrão",
      href: "https://doc.rust-lang.org/std/string/trait.ToString.html",
    },
    {
      label: "Trait Display na biblioteca padrão",
      href: "https://doc.rust-lang.org/std/fmt/trait.Display.html",
    },
  ],
} satisfies GlossaryEntry
