import type { GlossaryEntry } from "../Glossary"
import { CodeExample } from "../../lesson/Code"

export default {
  label: "TryFrom e FromStr",
  description: () => <><code>TryFrom</code> representa uma conversão que pode falhar e devolve <code>Result</code>. <code>FromStr</code> representa a leitura a partir de <code>&amp;str</code> e é a trait usada por <code>texto.parse()</code>. Cada implementação define o erro que a conversão pode devolver.</>,
  example: () => <CodeExample language="rust">{`struct Positive(u32);

impl TryFrom<u32> for Positive {
    type Error = &'static str;

    fn try_from(value: u32) -> Result<Self, Self::Error> {
        if value == 0 {
            return Err("o valor precisa ser positivo");
        }
        Ok(Self(value))
    }
}

fn main() {
    let value = Positive::try_from(3).expect("3 é positivo");
    assert_eq!(value.0, 3);
    assert!(Positive::try_from(0).is_err());
}`}</CodeExample>,
  references: [
    { label: "TryFrom e FromStr — documentação", href: "https://doc.rust-lang.org/std/convert/trait.TryFrom.html" },
    { label: "FromStr na biblioteca padrão", href: "https://doc.rust-lang.org/std/str/trait.FromStr.html" },
  ],
} satisfies GlossaryEntry
