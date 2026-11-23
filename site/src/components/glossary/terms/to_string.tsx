import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "to_string()",
  description: () => <><code>to_string()</code> produz uma <code>String</code> com a representação textual de um valor. Os tipos que implementam <code>Display</code> recebem esse método pela trait <code>ToString</code>.</>,
  example: () => <CodeExample language="rust">{`fn main() {
    let trecho: &str = "Olá";
    let mensagem: String = trecho.to_string();
    let numero_em_texto: String = 200.to_string();

    assert_eq!(mensagem, "Olá");
    assert_eq!(numero_em_texto, "200");
}`}</CodeExample>,
  steps: () => (
    <>
      <li>Um <code>&amp;str</code> vira uma <code>String</code> com o mesmo texto e armazenamento próprio. Um número vira o texto que representa seus dígitos.</li>
      <li>Para um <code>&amp;str</code>, <code>to_string()</code> e <code>to_owned()</code> produzem uma <code>String</code> com o mesmo conteúdo. A primeira chamada pede uma representação textual. A segunda pede uma versão que possui o conteúdo emprestado.</li>
    </>
  ),
} satisfies GlossaryEntry
