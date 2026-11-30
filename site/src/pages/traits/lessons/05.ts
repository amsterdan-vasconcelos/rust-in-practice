import type { LessonContent } from "../model"

export default {
  description: "Os bounds podem restringir só uma implementação e relacionar capacidades entre tipos de diferentes bibliotecas.",
  glossary: ["clone", "trait", "generics", "from_into", "fallible_conversion", "to_string"],
  sections: [
    {
      id: "clone-condicional",
      title: "Clone pertence à operação que o exige",
      terms: ["Implementação condicional", "Clone"],
      blocks: [
        "`Batch<T>` pode armazenar qualquer tipo adequado a um vetor. Apenas a implementação de `Clone` exige `T: Clone`. No exemplo, um item sem `Clone` cabe no contêiner, mas tentar clonar esse lote falharia.",
        {
          kind: "program",
          code: `struct Batch<T> {
    items: Vec<T>,
}

impl<T: Clone> Clone for Batch<T> {
    fn clone(&self) -> Self {
        Self {
            items: self.items.clone(),
        }
    }
}

struct ImportSession(u64);

fn main() {
    let names = Batch {
        items: vec![String::from("Cliente")],
    };
    println!("{}", names.clone().items[0]);

    let sessions = Batch {
        items: vec![ImportSession(7)],
    };
    println!("Sessão {}", sessions.items[0].0);
}`,
          output: "Cliente\nSessão 7",
        },
        "Colocar `T: Clone` na declaração da struct restringiria até a construção de um lote. Essa restrição, por si só, não forneceria o método `clone`. Para a struct com um único campo `Vec<T>` mostrada aqui, `#[derive(Clone)]` gera a clonagem condicional. O exemplo adapta o wrapper discutido no artigo de Matthias Endler.",
      ],
      references: [{ title: "Thinking in Traits — capacidades condicionais", href: "https://corrode.dev/blog/thinking-in-traits/" }],
    },
    {
      id: "blanket-implementation",
      title: "Uma implementação para todos os tipos compatíveis",
      terms: ["Blanket implementation", "Coerência"],
      blocks: [
        "`impl<T: Named> Greet for T` fornece `Greet` a todos os tipos que implementam `Named`. É uma blanket implementation. A implementação anterior também é genérica, mas seu alvo é a família `Batch<T>`.",
        {
          kind: "program",
          code: `trait Named {
    fn name(&self) -> &str;
}

trait Greet {
    fn greet(&self) -> String;
}

impl<T: Named> Greet for T {
    fn greet(&self) -> String {
        format!("Olá, {}", self.name())
    }
}

struct Customer(String);
impl Named for Customer {
    fn name(&self) -> &str {
        &self.0
    }
}

fn main() {
    println!("{}", Customer(String::from("Ana")).greet());
}`,
          output: "Olá, Ana",
        },
        "Uma implementação adicional de `Greet` para `Customer` entraria em conflito. Para esse tipo, as duas regras seriam aplicáveis. O compilador rejeita a sobreposição em vez de escolher uma versão específica.",
        {
          kind: "invalid",
          code: `trait Named {}
trait Greet {}

struct Customer;
impl Named for Customer {}

impl<T: Named> Greet for T {}
impl Greet for Customer {}

fn main() {
    let _customer = Customer;
}`,
          error: "E0119",
          output: "E0119 — implementações conflitantes de Greet para Customer.",
        },
      ],
      references: [{ title: "Coerência de implementações na Rust Reference", href: "https://doc.rust-lang.org/reference/items/implementations.html#trait-implementation-coherence" }],
    },
    {
      id: "display-e-conversoes",
      title: "Display, From e suas implementações complementares",
      terms: ["Display", "From e Into", "TryFrom"],
      blocks: [
        "Tipos que implementam `Display` recebem `ToString` pela regra da biblioteca padrão. Isso permite, por exemplo, formatar um SKU para exibição. Quando a conversão move dados sem falha, `From<Origem> for Destino` também oferece `Into<Destino> for Origem`, na mesma direção. `TryFrom` representa conversões que podem falhar.",
        {
          kind: "program",
          code: `use std::fmt;

struct Sku(String);
struct Label(String);

impl fmt::Display for Sku {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "SKU {}", self.0)
    }
}

impl From<Sku> for Label {
    fn from(value: Sku) -> Self {
        Self(value.0)
    }
}

fn main() {
    let sku = Sku(String::from("A-42"));
    println!("{}", sku.to_string());
    let label: Label = sku.into();
    println!("{}", label.0);
    println!("Cabe em u8: {}", u8::try_from(300_u16).is_ok());
}`,
          output: "SKU A-42\nA-42\nCabe em u8: false",
        },
        "`to_string()` empresta o SKU para formatá-lo. A chamada `sku.into()` consome o SKU para mover a string para `Label`. Em uma integração de ERP, escolher entre um empréstimo, uma cópia e a transferência de posse faz parte do contrato de conversão.",
      ],
      references: [
        { title: "ToString na biblioteca padrão", href: "https://doc.rust-lang.org/std/string/trait.ToString.html" },
        { title: "Conversões From na biblioteca padrão", href: "https://doc.rust-lang.org/std/convert/trait.From.html" },
      ],
    },
  ],
} satisfies LessonContent
