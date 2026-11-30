import type { LessonContent } from "../model"

export default {
  description: "Os mesmos números podem virar um vetor, um conjunto ou até o total de um pedido. O que faz a coleta mudar?",
  glossary: ["trait", "iterators", "option", "generics", "vec"],
  sections: [
    {
      id: "next-e-item",
      title: "Iterator descreve a produção de itens",
      terms: ["Iterator", "Tipo associado", "Option"],
      blocks: [
        "Antes de juntar vários valores, vamos pedir um de cada vez. Pense em uma lista de pedidos que você percorre do primeiro ao último. Para enxergar cada passo, o exemplo usa só os números de `1..=2` e chama `next()` três vezes.",
        { kind: "program", code: `fn main() {
    let mut items = 1..=2;

    println!("{:?}", items.next());
    println!("{:?}", items.next());
    println!("{:?}", items.next());
}`, output: "Some(1)\nSome(2)\nNone" },
        "Na primeira chamada vem `Some(1)`. Na segunda, `Some(2)`. Quando o intervalo termina, ele devolve `None`. Esses dois casos formam o `Option` que o método retorna. Como cada chamada avança o percurso, o método recebe `&mut self` e a variável precisa ser `mut`.",
        "Nesse intervalo, o que vem dentro de `Some` é um número. Um percurso por nomes poderia entregar texto. `Iterator` chama o tipo do valor produzido de `Item`. Ele é um tipo associado, ou seja, cada implementação escolhe o seu.",
      ],
      references: [{ title: "Iterator::next na biblioteca padrão", href: "https://doc.rust-lang.org/std/iter/trait.Iterator.html#tymethod.next" }],
    },
    {
      id: "destinos-da-coleta",
      title: "O destino decide como coletar",
      terms: ["FromIterator", "collect", "Inferência"],
      blocks: [
        "Agora imagine que o estoque devolveu os números `1, 2, 2, 3`. Para conferir a sequência recebida, guarde os quatro valores em um vetor. Para contar só os códigos distintos, reúna os mesmos valores em um conjunto. Repare que a chamada a `collect()` nos dois caminhos é igual.",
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
        "Cada chamada a `iter()` inicia um percurso novo, que empresta os elementos. Por isso, antes de coletar os números, `copied()` transforma cada `&i32` em `i32`. Inteiros podem ser copiados dessa forma porque implementam `Copy`.",
        "A anotação `let list: Vec<i32>` diz ao compilador qual destino usar. Se quiser indicá-lo na chamada, pode escrever `collect::<Vec<_>>()`. O sublinhado pede que o compilador deduza o tipo dos elementos a partir do iterador.",
        "Como o mesmo método constrói os dois resultados? Na assinatura, `B: FromIterator<Self::Item>` pede que o destino `B` saiba se construir com o `Item` deste iterador. `collect()` entrega o percurso a `FromIterator::from_iter`. O vetor mantém as repetições e a ordem. `HashSet` guarda cada valor uma vez, sem garantir uma ordem de apresentação.",
        "As últimas duas coletas usam a mesma ideia com outros itens. `String` junta os caracteres de `API`, e `HashMap` lê cada par como uma chave e seu valor. Os exemplos de texto e mapa adaptam a explicação de Matthias Endler.",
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
        "No fechamento de um pedido, o que interessa pode ser apenas o total em centavos. O tipo `OrderTotal` guarda esse número. Ao implementar `FromIterator<u64>`, podemos usar `collect()` para somar os preços conforme eles chegam.",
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
        "Veja `I: IntoIterator<Item = u64>` na assinatura de `from_iter`. A função aceita uma fonte da qual possa obter um iterador de `u64`. Ela chama `into_iter()`, soma os valores e embrulha o resultado em `Self`, que aqui é `OrderTotal`.",
        "A saída registra `2550 centavos`. Em um pedido real, ainda seria preciso definir a moeda, as regras de arredondamento e o que acontece se a soma ultrapassar o limite do tipo. Uma função que precisa devolver esse erro pode acumular com `checked_add` e retornar um `Result`.",
      ],
    },
  ],
} satisfies LessonContent
