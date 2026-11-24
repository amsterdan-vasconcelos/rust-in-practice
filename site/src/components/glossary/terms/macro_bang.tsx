import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "! em macros",
  description: () => <>Um <code>!</code> depois de um nome, como em <code>println!</code>, indica uma chamada de macro. O compilador expande a macro em código durante a compilação.</>,
  example: () => <CodeExample language="rust">{`fn main() {
    let nome = "Ana";
    println!("Olá, {nome}!");

    let saudacao = format!("Olá, {nome}!");
    assert_eq!(saudacao, "Olá, Ana!");

    let concluido = false;
    assert!(!concluido);
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>println!</code> imprime o texto no terminal. <code>format!</code> usa a mesma sintaxe de formatação e devolve uma <code>String</code>. <code>assert_eq!</code> verifica se dois valores são iguais.</li>
      <li>Em <code>!concluido</code>, o <code>!</code> vem antes de um valor booleano e é o operador de negação. Nesse caso, transforma <code>false</code> em <code>true</code>.</li>
    </>
  ),
  references: [
    {
      label: "Chamadas de macro na Rust Reference",
      href: "https://doc.rust-lang.org/reference/macros.html#macro-invocation",
    },
  ],
} satisfies GlossaryEntry
