import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "map()",
  description: () => <><code>map()</code> aplica uma função a valores. O tipo que recebe a chamada define quais valores são transformados. Podemos usar <code>map()</code> em <code>Option</code>, <code>Result</code> e iteradores.</>,
  example: () => <CodeExample language="rust">{`fn main() {
    let apelido: Option<&str> = Some("Bia");
    let apelido = apelido.map(|texto| texto.to_string());
    assert_eq!(apelido, Some(String::from("Bia")));

    let ausente: Option<&str> = None;
    assert_eq!(ausente.map(|texto| texto.to_string()), None);

    let sucesso: Result<i32, &str> = Ok(4);
    let falha: Result<i32, &str> = Err("sem número");
    assert_eq!(sucesso.map(|n| n * 2), Ok(8));
    assert_eq!(falha.map(|n| n * 2), Err("sem número"));

    let dobrados: Vec<i32> = [1, 2, 3].into_iter().map(|n| n * 2).collect();
    assert_eq!(dobrados, vec![2, 4, 6]);
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>|n| n * 2</code> é uma pequena função, chamada closure, que recebe <code>n</code> e devolve o dobro.</li>
      <li>Em <code>Option</code>, <code>map()</code> aplica a função ao valor de <code>Some</code>. <code>None</code> passa direto. Em <code>Result</code>, <code>map()</code> transforma o valor de <code>Ok</code> e repassa <code>Err</code> com o erro original.</li>
      <li>Em um iterador, <code>map()</code> transforma cada item à medida que ele é lido. No exemplo, <code>collect()</code> percorre o iterador e guarda os resultados em um vetor.</li>
    </>
  ),
} satisfies GlossaryEntry
