import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "String e &str",
  description: () => <>Uma <code>String</code> possui o armazenamento do texto. Um <code>&amp;str</code> é uma referência para ler um texto inteiro ou um trecho dele. Operações de leitura podem trabalhar com o trecho emprestado.</>,
  example: () => <CodeExample language="rust">{`fn limpar(texto: String) -> String {
    let trecho: &str = texto.trim();
    trecho.to_owned()
}

fn main() {
    let original = String::from("  Bom  dia  ");
    let limpo = limpar(original);

    assert_eq!(limpo, "Bom  dia");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>trim()</code> encontra o trecho entre os espaços das pontas e devolve um <code>&amp;str</code> que usa o armazenamento original. Os espaços entre as palavras continuam no trecho.</li>
      <li>O trecho emprestado depende da <code>String</code> <code>texto</code>, que é descartada no fim da função.</li>
      <li><code>to_owned()</code> copia os bytes do trecho para uma nova <code>String</code>. A função devolve essa <code>String</code>, que continua válida depois que <code>texto</code> sai de escopo.</li>
    </>
  ),
} satisfies GlossaryEntry
