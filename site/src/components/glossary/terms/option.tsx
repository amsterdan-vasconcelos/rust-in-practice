import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Option<T>",
  description: () => <><code>Option&lt;T&gt;</code> é um enum que representa um valor opcional. <code>Some(valor)</code> guarda um valor do tipo <code>T</code>. <code>None</code> representa a ausência desse valor.</>,
  example: () => <CodeExample language="rust">{`fn main() {
    let ausente: Option<String> = None;
    let vazio = Some(String::new());
    let preenchido = Some(String::from("Volume 1"));

    println!("{ausente:?}"); // None
    println!("{vazio:?}"); // Some("")
    println!("{preenchido:?}"); // Some("Volume 1")
}`}</CodeExample>,
  steps: () => (
    <>
      <li><code>None</code> indica que nenhum texto foi informado. A anotação <code>Option&lt;String&gt;</code> diz qual tipo seria guardado se houvesse um valor.</li>
      <li><code>String::new()</code> cria uma <code>String</code> com zero caracteres. <code>Some(String::new())</code> guarda esse texto vazio.</li>
      <li>Um texto preenchido, como <code>Volume 1</code>, também fica dentro de <code>Some</code>. A variante indica se o valor existe, e o conteúdo informa qual é esse valor.</li>
    </>
  ),
} satisfies GlossaryEntry
