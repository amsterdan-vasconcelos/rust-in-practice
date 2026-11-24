import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "map_err()",
  description: () => <><code>map_err()</code> transforma o erro dentro de um <code>Result</code>. Em <code>Err</code>, chama a função passada e guarda o retorno em um novo <code>Err</code>. Em <code>Ok</code>, repassa o valor de sucesso.</>,
  example: () => <CodeExample language="rust">{`fn ler_idade(texto: &str) -> Result<u32, String> {
    texto
        .parse::<u32>()
        .map_err(|erro| format!("idade inválida: {erro}"))
}

fn main() {
    assert_eq!(ler_idade("20"), Ok(20));

    let erro = ler_idade("vinte").unwrap_err();
    assert!(erro.starts_with("idade inválida: "));
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>parse::&lt;u32&gt;()</code> devolve um <code>Result</code> com o número ou um erro de conversão. <code>map_err()</code> usa <code>format!</code> para acrescentar contexto e devolver uma <code>String</code> no caso de erro.</li>
      <li>Quando <code>parse()</code> devolve <code>Ok(20)</code>, a função passada a <code>map_err()</code> fica sem ser chamada. O resultado continua <code>Ok(20)</code>.</li>
    </>
  ),
  references: [
    {
      label: "Result::map_err na biblioteca padrão",
      href: "https://doc.rust-lang.org/std/result/enum.Result.html#method.map_err",
    },
  ],
} satisfies GlossaryEntry
