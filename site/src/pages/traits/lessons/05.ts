import type { LessonContent } from "../model"

export default {
  description: "Um lote pode guardar qualquer item. O que precisa mudar para que ele também possa ser clonado?",
  glossary: ["clone", "trait", "generics", "from_into", "fallible_conversion", "to_string"],
  sections: [
    {
      id: "clone-condicional",
      title: "Clone pertence à operação que o exige",
      terms: ["Implementação condicional", "Clone"],
      blocks: [
        "Imagine um importador que reúne itens em lotes. Um lote de nomes de clientes pode ser duplicado antes de receber ajustes. Um lote de sessões, por outro lado, pode só precisar manter os valores juntos. Dá para usar o mesmo `Batch<T>` nesses dois casos?",
        "Veja onde entra `T: Clone`. A condição aparece no bloco que implementa `Clone`, enquanto a declaração de `Batch<T>` só guarda um vetor de itens.",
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
        "O lote de `String` pode chamar `clone()`, porque o método sabe duplicar cada item do vetor. O lote de `ImportSession` continua válido e pode ser lido normalmente. Se você tentasse cloná-lo, faltaria uma implementação de `Clone` para seus itens.",
        "Exigir `T: Clone` na própria `struct` impediria até a criação desse segundo lote. Para o lote de um único campo `Vec<T>`, `#[derive(Clone)]` pode gerar a implementação condicional que escrevemos à mão. Esse exemplo adapta o lote apresentado por Matthias Endler.",
      ],
      references: [{ title: "Thinking in Traits — capacidades condicionais", href: "https://corrode.dev/blog/thinking-in-traits/" }],
    },
    {
      id: "blanket-implementation",
      title: "Uma implementação para todos os tipos compatíveis",
      terms: ["Blanket implementation", "Coerência"],
      blocks: [
        "Agora pense em uma tela que cumprimenta clientes e outros usuários pelo nome. Dá para escrever a saudação uma vez se cada tipo oferecer um método `name()`. A trait `Named` pede esse método e `Greet` descreve a operação de cumprimentar.",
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
        "O bloco `impl<T: Named> Greet for T` diz que qualquer `T` que saiba fornecer seu nome recebe a saudação. Por isso `Customer` só precisa implementar `Named` para que `.greet()` funcione. Essa regra geral se chama `blanket implementation`. Seu alvo é todo tipo compatível, enquanto a implementação anterior valia para a família `Batch<T>`.",
        "E se acrescentarmos outra implementação de `Greet` específica para `Customer`? Assim que `Customer` implementa `Named`, as duas regras passam a servir para o mesmo par de tipo e trait. O Rust rejeita essa sobreposição com o erro mostrado abaixo. Esse é um aspecto da coerência das implementações.",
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
        "Vamos usar a mesma ideia para exibir um código de produto. Ao imprimir o SKU, queremos ver `SKU A-42`. Para construir uma etiqueta, queremos aproveitar o valor interno `A-42`. Compare como as duas operações usam o mesmo valor.",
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
        "A primeira chamada, `sku.to_string()`, empresta `sku`. Conseguimos chamá-la depois de implementar `Display` porque a biblioteca padrão já fornece `ToString` aos tipos que implementam `Display`. O corpo de `fmt` decide que texto sai na tela.",
        "Para criar a etiqueta, escrevemos `From<Sku> for Label`. Com essa implementação, a biblioteca fornece a conversão equivalente `Into<Label>` para `Sku`. As duas expressam a mesma direção, do SKU para a etiqueta. Aqui `sku.into()` consome o valor e move sua `String` para `Label`.",
        "Converter `300_u16` para `u8` é outro caso. O valor ultrapassa o que cabe em `u8`, então usamos `TryFrom` para que a falha apareça no `Result`. Ao desenhar uma conversão, essas duas perguntas ajudam. A operação precisa ficar com o valor original? E toda entrada válida do tipo de origem cabe no destino?",
      ],
      references: [
        { title: "ToString na biblioteca padrão", href: "https://doc.rust-lang.org/std/string/trait.ToString.html" },
        { title: "Conversões From na biblioteca padrão", href: "https://doc.rust-lang.org/std/convert/trait.From.html" },
      ],
    },
  ],
} satisfies LessonContent
