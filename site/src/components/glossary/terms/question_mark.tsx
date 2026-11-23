import type { GlossaryEntry } from "../Glossary"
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
} satisfies GlossaryEntry
