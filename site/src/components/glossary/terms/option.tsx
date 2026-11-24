import type { GlossaryEntry } from "../Glossary"
import { TraitImplementation } from "../TraitImplementation"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "Option<T>",
  description: () => <><code>Option&lt;T&gt;</code> é um enum que representa um valor opcional. <code>Some(valor)</code> guarda um valor do tipo <code>T</code>. <code>None</code> representa a ausência desse valor.</>,
  example: () => <CodeExample language="rust">{`fn main() {
    let ausente: Option<String> = None;
    let vazio = Some(String::new());
    let preenchido = Some(String::from("Volume 1"));
    assert_eq!(Option::<String>::default(), ausente);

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
  implementation: () => (
    <TraitImplementation
      title="Default para Option<T>"
      source="https://doc.rust-lang.org/src/core/option.rs.html#2304"
      code={`impl<T> Default for Option<T> {
    fn default() -> Option<T> {
        None
    }
}`}
    >
      A implementação, mostrada sem o <code>const</code> da biblioteca padrão, escolhe
      <code>None</code>. Assim, <code>Option::&lt;String&gt;::default()</code> representa uma
      descrição ausente. Para guardar a descrição vazia, você pode escrever <code>Some(String::new())</code>.
    </TraitImplementation>
  ),
  references: [
    {
      label: "Enum Option na biblioteca padrão",
      href: "https://doc.rust-lang.org/std/option/enum.Option.html",
    },
  ],
} satisfies GlossaryEntry
