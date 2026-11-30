import type { LessonContent } from "../model"

export default {
  description: "Iterator produz elementos um de cada vez. FromIterator define como cada tipo de destino os usa.",
  glossary: ["trait", "iterators", "option", "generics", "vec"],
  sections: [
    {
      id: "next-e-item",
      title: "Iterator descreve a produção de itens",
      terms: ["Iterator", "Tipo associado", "Option"],
      blocks: [
        "`Iterator` define o tipo associado `Item`, escolhido por cada implementação. Em um iterador de intervalos como `1..=2`, o item é um número. `next(&mut self)` precisa de acesso mutável porque avança o estado do iterador. `Some(valor)` entrega um item e `None` sinaliza que essa chamada chegou ao fim.",
        { kind: "program", code: `fn main() {
    let mut items = 1..=2;

    println!("{:?}", items.next());
    println!("{:?}", items.next());
    println!("{:?}", items.next());
}`, output: "Some(1)\nSome(2)\nNone" },
        "`iter()` percorre a coleção por referência. No próximo exemplo, `copied()` transforma cada `&i32` em `i32`, pois inteiros implementam `Copy`. Chamadas separadas a `iter()` começam percursos separados.",
      ],
      references: [{ title: "Iterator::next na biblioteca padrão", href: "https://doc.rust-lang.org/std/iter/trait.Iterator.html#tymethod.next" }],
    },
    {
      id: "destinos-da-coleta",
      title: "O destino decide como coletar",
      terms: ["FromIterator", "collect", "Inferência"],
      blocks: [
        "`collect()` delega a construção a `FromIterator::from_iter`. O bound da assinatura, `B: FromIterator<Self::Item>`, exige que o destino `B` saiba receber os itens do iterador atual. A anotação da variável pode indicar o destino. A alternativa `collect::<Vec<_>>()` escolhe o vetor na própria chamada e deixa o tipo do item para a inferência.",
        {
          kind: "diagram",
          caption: "Cada percurso produz os mesmos valores. O tipo de destino decide como armazená-los.",
          paths: [
            ["1, 2, 2, 3", "collect para Vec", "[1, 2, 2, 3]"],
            ["1, 2, 2, 3", "collect para HashSet", "{1, 2, 3}"],
          ],
        },
        {
          kind: "program",
          code: `use std::collections::{HashMap, HashSet};

fn main() {
    let values = [1, 2, 2, 3];
    let list: Vec<i32> = values.iter().copied().collect();
    let unique: HashSet<i32> = values.iter().copied().collect();
    let text: String = ['A', 'P', 'I'].into_iter().collect();
    let stock: HashMap<_, _> = [("caneca", 8), ("livro", 3)].into_iter().collect();

    println!("{list:?}");
    println!("Valores distintos: {}", unique.len());
    println!("{text}");
    println!("Canecas: {}", stock["caneca"]);
}`,
          output: "[1, 2, 2, 3]\nValores distintos: 3\nAPI\nCanecas: 8",
        },
        "O vetor preserva a sequência e as repetições. O conjunto guarda elementos únicos e não garante ordem de apresentação. A `String` reúne caracteres e o `HashMap` recebe pares de chave e valor. Os exemplos de texto e mapa adaptam o mecanismo apresentado por Matthias Endler.",
      ],
      references: [
        { title: "Thinking in Traits — composição pelo tipo do item", href: "https://corrode.dev/blog/thinking-in-traits/" },
        { title: "FromIterator na biblioteca padrão", href: "https://doc.rust-lang.org/std/iter/trait.FromIterator.html" },
      ],
    },
    {
      id: "total-de-um-pedido",
      title: "Um destino que soma em vez de armazenar",
      blocks: [
        "Um total de pedido pode consumir valores em centavos e guardar só a soma. O método genérico `from_iter` recebe qualquer fonte que implemente `IntoIterator<Item = u64>`. `Self` é `OrderTotal`, o tipo que está sendo construído.",
        {
          kind: "program",
          code: `struct OrderTotal(u64);

impl FromIterator<u64> for OrderTotal {
    fn from_iter<I: IntoIterator<Item = u64>>(values: I) -> Self {
        Self(values.into_iter().sum())
    }
}

fn main() {
    let total: OrderTotal = [1500_u64, 725, 325].into_iter().collect();
    println!("{} centavos", total.0);
}`,
          output: "2550 centavos",
        },
        "Essa soma é didática. Em um sistema financeiro, a política de overflow, a moeda e as regras de arredondamento precisam fazer parte do modelo. Um acumulador que deve relatar overflow pode usar `checked_add` e devolver um `Result`.",
      ],
    },
  ],
} satisfies LessonContent
