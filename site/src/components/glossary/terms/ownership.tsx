import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Ownership",
  description: () => <>Ownership, ou posse, define quem é responsável por um valor e por liberar seus recursos. Uma atribuição pode transferir a posse para outra variável. Uma referência permite emprestar o valor durante uma leitura ou alteração.</>,
  example: () => <CodeExample language="rust">{`fn mostrar(texto: &str) {
    println!("{texto}");
}

fn main() {
    let nome = String::from("Ana");

    mostrar(&nome);
    assert_eq!(nome, "Ana");

    let destino = nome;
    assert_eq!(destino, "Ana");
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>mostrar(&amp;nome)</code> empresta o texto. A <code>String</code> continua sob a posse de <code>nome</code>, por isso podemos usar <code>nome</code> depois da chamada.</li>
      <li><code>let destino = nome</code> move a <code>String</code> para <code>destino</code>. A partir dessa linha, usamos <code>destino</code> para acessar o valor. Seus recursos são liberados quando o novo dono sai de escopo.</li>
    </>
  ),
  references: [
    {
      label: "Posse e movimentação de valores no Rust Book",
      href: "https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html",
    },
  ],
} satisfies GlossaryEntry
