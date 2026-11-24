import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Operador ?",
  description: () => <>O ponto de interrogação <code>?</code> simplifica a propagação de resultados. Em um <code>Result</code>, ele extrai o valor de <code>Ok</code> ou devolve o <code>Err</code> imediatamente para quem chamou a função.</>,
  example: () => <CodeExample language="rust">{`use std::num::ParseIntError;

fn menor_numero(a: &str, b: &str) -> Result<i32, ParseIntError> {
    let primeiro: i32 = a.parse()?;
    let segundo: i32 = b.parse()?;

    Ok(primeiro.min(segundo))
}

fn main() {
    assert_eq!(menor_numero("8", "3").unwrap(), 3);
    assert!(menor_numero("oito", "3").is_err());
    assert!(menor_numero("8", "três").is_err());
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>parse()</code> tenta transformar texto em um número. Se a primeira conversão falhar, o primeiro <code>?</code> devolve o erro antes de tentar a segunda.</li>
      <li>Se a primeira funcionar e a segunda falhar, o segundo <code>?</code> devolve o erro. O código só compara os números quando as duas conversões produzem <code>Ok</code>.</li>
      <li>Em uma função que devolve <code>Option</code>, <code>?</code> também pode extrair o valor de <code>Some</code> ou retornar <code>None</code> imediatamente.</li>
    </>
  ),
  implementation: () => (
    <TraitImplementation
      title="Try para Result<T, E>"
      source="https://doc.rust-lang.org/src/core/result.rs.html#2165"
      code={`const impl<T, E> ops::Try for Result<T, E> {
    // Tipos associados e from_output omitidos.

    fn branch(self) -> ControlFlow<Self::Residual, Self::Output> {
        match self {
            Ok(v) => ControlFlow::Continue(v),
            Err(e) => ControlFlow::Break(Err(e)),
        }
    }
}`}
    >
      Para um <code>Result</code>, <code>?</code> usa essa decisão: em <code>Continue</code>,
      a expressão produz o valor de <code>Ok</code>. Em <code>Break</code>, a função retorna
      cedo. Quando a função também devolve <code>Result</code>, <code>FromResidual</code> usa
      <code>From</code> para converter o erro ao tipo esperado. O operador <code>?</code>
      está disponível no Rust estável. O uso direto de <code>Try</code> ainda é experimental.
    </TraitImplementation>
  ),
  references: [
    {
      label: "Propagação de erros com ? no Rust Book",
      href: "https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html#the--operator-shortcut",
    },
  ],
} satisfies GlossaryEntry
