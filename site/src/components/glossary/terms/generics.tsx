import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Genéricos",
  description: () => <>Um parâmetro de tipo permite escrever uma estrutura ou função que funciona com tipos diferentes. Uma restrição como <code>T: Display</code> declara a capacidade que o tipo precisa oferecer para certa operação.</>,
  example: () => <CodeExample language="rust">{`use std::fmt::Display;

struct Caixa<T> {
    valor: T,
}

impl<T> Caixa<T> {
    fn new(valor: T) -> Self {
        Self { valor }
    }
}

impl<T: Display> Caixa<T> {
    fn mostrar(&self) -> String {
        format!("{}", self.valor)
    }
}

fn main() {
    let numero = Caixa::new(42);
    let texto = Caixa::new(String::from("Olá"));

    assert_eq!(numero.mostrar(), "42");
    assert_eq!(texto.mostrar(), "Olá");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>T</code> representa o tipo do campo <code>valor</code>. O compilador deduz esse tipo pelo argumento recebido em <code>Caixa::new</code>.</li>
      <li><code>new</code> aceita qualquer tipo <code>T</code>. O método <code>mostrar</code> está no bloco com a restrição <code>T: Display</code>, pois usa a formatação <code>&#123;&#125;</code>.</li>
      <li>Os tipos concretos são <code>Caixa&lt;i32&gt;</code> e <code>Caixa&lt;String&gt;</code>. Tanto o inteiro quanto a <code>String</code> implementam <code>Display</code>, então a mesma implementação de <code>mostrar</code> funciona nos dois casos.</li>
    </>
  ),
} satisfies GlossaryEntry
