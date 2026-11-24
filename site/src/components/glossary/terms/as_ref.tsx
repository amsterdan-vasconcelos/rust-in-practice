import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Referências e empréstimos",
  description: () => <>Uma referência permite acessar um valor emprestado. <code>&amp;T</code> oferece acesso compartilhado. <code>&amp;mut T</code> oferece acesso exclusivo para modificar o valor enquanto durar o empréstimo.</>,
  example: () => <CodeExample language="rust">{`fn contar_letras(texto: &str) -> usize {
    texto.chars().count()
}

fn acrescentar_exclamacao(texto: &mut String) {
    texto.push('!');
}

fn main() {
    let mut nome = String::from("Ana");
    assert_eq!(contar_letras(&nome), 3);

    let trecho: &str = nome.as_ref();
    assert_eq!(contar_letras(trecho), 3);

    acrescentar_exclamacao(&mut nome);
    assert_eq!(nome, "Ana!");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>contar_letras(&amp;nome)</code> lê o texto emprestado. A variável <code>nome</code> continua disponível depois da chamada.</li>
      <li><code>nome.as_ref()</code> também oferece um <code>&amp;str</code> com o mesmo texto, sem copiar os bytes.</li>
      <li><code>acrescentar_exclamacao(&amp;mut nome)</code> recebe um empréstimo mutável e altera a mesma <code>String</code>.</li>
    </>
  ),
  implementation: () => (
    <TraitImplementation
      title="AsRef<str> para String"
      source="https://doc.rust-lang.org/src/alloc/string.rs.html#3159"
      code={`impl AsRef<str> for String {
    fn as_ref(&self) -> &str {
        String::as_str(self)
    }
}`}
    >
      Essa forma explicita a conversão que a biblioteca padrão faz ao retornar <code>self</code>
      como <code>&amp;str</code>. No exemplo acima, <code>&amp;nome</code> faz o empréstimo
      e o compilador converte <code>&amp;String</code> em <code>&amp;str</code> via <code>Deref</code>.
      A chamada <code>nome.as_ref()</code> pede essa referência usando o método da trait.
    </TraitImplementation>
  ),
  references: [
    {
      label: "Referências e empréstimos no Rust Book",
      href: "https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html",
    },
    {
      label: "Trait AsRef",
      href: "https://doc.rust-lang.org/std/convert/trait.AsRef.html",
    },
  ],
} satisfies GlossaryEntry
