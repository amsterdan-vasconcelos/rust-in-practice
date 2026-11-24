import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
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
  implementation: () => (
    <TraitImplementation
      title="Deref para String"
      source="https://doc.rust-lang.org/src/alloc/string.rs.html#2896"
      code={`impl std::ops::Deref for String {
    type Target = str;

    fn deref(&self) -> &Self::Target {
        String::as_str(self)
    }
}`}
    >
      Essa é uma forma equivalente de escrever o <code>impl</code> da biblioteca padrão.
      <code>Target = str</code> permite ao compilador encontrar em <code>str</code> um método
      como <code>trim()</code> quando a chamada parte de uma <code>String</code>.
      <code>deref()</code> fornece a referência para o texto que a <code>String</code> já tem.
    </TraitImplementation>
  ),
  references: [
    {
      label: "String na biblioteca padrão",
      href: "https://doc.rust-lang.org/std/string/struct.String.html",
    },
    {
      label: "str::trim na biblioteca padrão",
      href: "https://doc.rust-lang.org/std/primitive.str.html#method.trim",
    },
  ],
} satisfies GlossaryEntry
