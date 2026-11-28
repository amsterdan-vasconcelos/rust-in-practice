import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "unwrap() e expect()",
  description: () => <>Tiram o valor de <code>Ok</code> ou <code>Some</code>. Em <code>Err</code> ou <code>None</code>, causam um pânico. <code>expect</code> acrescenta uma mensagem sobre a condição esperada. Em um teste, isso deixa claro qual preparação falhou. Em código de aplicação, <code>?</code> ou <code>match</code> permitem tratar a falha.</>,
  example: () => <CodeExample language="rust">{`fn main() {
    let number = "42".parse::<u32>().expect("o texto deve conter um número");
    let first = [number].first().copied().unwrap();

    assert_eq!(first, 42);
}`}</CodeExample>,
  references: [
    { label: "unwrap() e expect() — documentação", href: "https://doc.rust-lang.org/std/result/enum.Result.html#method.unwrap" },
    { label: "Option::unwrap", href: "https://doc.rust-lang.org/std/option/enum.Option.html#method.unwrap" },
  ],
} satisfies GlossaryEntry
