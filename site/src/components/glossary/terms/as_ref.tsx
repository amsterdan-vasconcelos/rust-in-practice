import type { GlossaryEntry } from "../Glossary"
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

    acrescentar_exclamacao(&mut nome);
    assert_eq!(nome, "Ana!");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>contar_letras(&amp;nome)</code> lê o texto emprestado. A variável <code>nome</code> continua disponível depois da chamada.</li>
      <li><code>acrescentar_exclamacao(&amp;mut nome)</code> recebe um empréstimo mutável e altera a mesma <code>String</code>.</li>
    </>
  ),
} satisfies GlossaryEntry
