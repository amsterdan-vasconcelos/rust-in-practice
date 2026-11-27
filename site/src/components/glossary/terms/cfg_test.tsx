import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "#[cfg(test)]",
  description: () => <><code>#[cfg(test)]</code> inclui um item quando o Rust está compilando o alvo de testes. É comum usar esse atributo em um módulo que guarda testes e código de apoio a eles.</>,
  example: () => <CodeExample language="rust">{`fn dobrar(numero: i32) -> i32 {
    numero * 2
}

fn main() {
    println!("{}", dobrar(3));
}

#[cfg(test)]
mod tests {
    use crate::dobrar;

    #[test]
    fn dobra_um_numero() {
        assert_eq!(dobrar(3), 6);
    }
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>#[cfg(test)]</code> controla quando o módulo <code>tests</code> entra na compilação. <code>#[test]</code> marca uma função para ser executada pela ferramenta de testes.</li>
    </>
  ),
  references: [
    {
      label: "Atributo #[cfg(test)] no Rust Book",
      href: "https://doc.rust-lang.org/book/ch11-03-test-organization.html#the-tests-module-and-cfgtest",
    },
  ],
} satisfies GlossaryEntry
