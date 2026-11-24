import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Result<T, E>",
  description: () => <><code>Result&lt;T, E&gt;</code> é um enum que representa o resultado de uma operação que pode falhar. <code>Ok(valor)</code> guarda o valor de sucesso do tipo <code>T</code>. <code>Err(erro)</code> guarda o erro do tipo <code>E</code>.</>,
  example: () => <CodeExample language="rust">{`fn dividir(dividendo: u32, divisor: u32) -> Result<u32, &'static str> {
    if divisor == 0 {
        return Err("o divisor não pode ser zero");
    }

    Ok(dividendo / divisor)
}

fn main() {
    for resultado in [dividir(12, 3), dividir(12, 0)] {
        match resultado {
            Ok(valor) => println!("Resultado: {valor}"),
            Err(erro) => println!("Erro: {erro}"),
        }
    }
}`}</CodeExample>,
  steps: () => (
    <>
      <li>Neste exemplo, <code>T</code> é <code>u32</code> e <code>E</code> é <code>&amp;'static str</code>, o tipo da mensagem literal usada como erro.</li>
      <li><code>dividir(12, 3)</code> devolve <code>Ok(4)</code>. Com divisor zero, a função devolve <code>Err</code> antes de fazer a divisão.</li>
      <li><code>match</code> permite decidir o que fazer em cada variante. Em uma função que também devolve <code>Result</code>, o operador <code>?</code> pode devolver um erro antecipadamente para quem chamou.</li>
    </>
  ),
  references: [
    {
      label: "Enum Result na biblioteca padrão",
      href: "https://doc.rust-lang.org/std/result/enum.Result.html",
    },
  ],
} satisfies GlossaryEntry
