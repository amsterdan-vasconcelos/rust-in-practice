import type { LessonContent } from "../model"

export default {
  description: "O tipo de destino pode determinar se a coleta processa todos os valores ou se encerra na primeira falha.",
  glossary: ["iterators", "result", "option", "map", "question_mark", "fallible_conversion"],
  sections: [
    {
      id: "coletar-todas-ou-parar",
      title: "O destino muda quais itens são processados",
      terms: ["Coleta com falha", "Interrupção na primeira falha"],
      blocks: [
        "Cada conversão gera um `Result`. A coleta em `Vec<Result<u32, _>>` trata cada resultado como item do vetor e registra até as falhas. Já o destino `Result<Vec<u32>, _>` devolve o primeiro erro e interrompe a cadeia. O tipo interno, neste caso `Vec<u32>`, recebe os valores bem-sucedidos se a coleta terminar com sucesso.",
        {
          kind: "program",
          code: `use std::collections::HashSet;

fn main() {
    let input = ["12", "invalido", "36"];
    let individual: Vec<Result<u32, _>> = input.iter().map(|text| text.parse::<u32>()).collect();

    let grouped: Result<Vec<u32>, _> = input
        .iter()
        .map(|text| {
            println!("Tentativa: {text}");
            text.parse::<u32>()
        })
        .collect();

    println!("Resultados individuais: {}", individual.len());
    println!("A coleta em Result falhou: {}", grouped.is_err());

    let distinct: Result<HashSet<_>, _> = ["12", "12", "36"]
        .into_iter()
        .map(str::parse::<u32>)
        .collect();
    let optional: Option<Vec<_>> = [Some(12), None, Some(36)].into_iter().collect();

    println!("Distintos: {}", distinct.expect("entradas válidas").len());
    println!("Option sem todos os itens: {}", optional.is_none());
}`,
          output: "Tentativa: 12\nTentativa: invalido\nResultados individuais: 3\nA coleta em Result falhou: true\nDistintos: 2\nOption sem todos os itens: true",
        },
        {
          kind: "diagram",
          caption: "O vetor mantém as três respostas. Result encerra o consumo no primeiro erro.",
          paths: [
            ["Vec de resultados", "12 → falha → 36", "Três resultados"],
            ["Result de vetor", "12 → falha", "Erro de conversão"],
          ],
        },
        "Na segunda cadeia, o valor `36` nunca chega à closure. A mesma regra aceita `Result<HashSet<_>, _>`, cujo destino interno reúne valores únicos. `Option<Vec<_>>` segue ideia análoga. A presença de um `None` interrompe a coleta. Essa comparação adapta o exemplo de coleta falível discutido por Matthias Endler.",
      ],
      references: [
        { title: "Thinking in Traits — composição que altera o comportamento", href: "https://corrode.dev/blog/thinking-in-traits/" },
        { title: "Implementações de Result na biblioteca padrão", href: "https://doc.rust-lang.org/std/result/enum.Result.html" },
      ],
    },
    {
      id: "validacao-de-produtos",
      title: "Validação em lote para um catálogo",
      terms: ["TryFrom", "Falha parcial"],
      blocks: [
        "Uma importação pode precisar de duas políticas. Para registrar todas as linhas inválidas, um vetor de resultados preserva a posição de cada tentativa. Para aceitar o lote apenas quando as entradas são válidas, `Result<Vec<_>, _>` encerra na primeira rejeição. Ambas podem se apoiar na mesma conversão `TryFrom`.",
        {
          kind: "program",
          code: `struct ProductCode(String);

impl TryFrom<&str> for ProductCode {
    type Error = &'static str;

    fn try_from(value: &str) -> Result<Self, Self::Error> {
        let value = value.trim();
        if value.is_empty() {
            return Err("código vazio");
        }
        Ok(Self(value.to_owned()))
    }
}

fn validate(input: &[&str]) -> Result<Vec<ProductCode>, &'static str> {
    let mut products = Vec::new();
    for &entry in input {
        products.push(ProductCode::try_from(entry)?);
    }
    Ok(products)
}

fn main() {
    let input = ["A1", "", "B2"];
    let all: Vec<_> = input.into_iter().map(ProductCode::try_from).collect();
    let first_error: Result<Vec<_>, _> = input.into_iter().map(ProductCode::try_from).collect();

    println!(
        "Erros encontrados: {}",
        all.iter().filter(|item| item.is_err()).count()
    );
    println!("Falha no lote: {}", first_error.is_err());
    println!("Falha no loop: {}", validate(&input).is_err());

    if let Ok(products) = validate(&["B2"]) {
        println!("Código validado: {}", products[0].0);
    }
}`,
          output: "Erros encontrados: 1\nFalha no lote: true\nFalha no loop: true\nCódigo validado: B2",
        },
        "No loop escrito à mão, um `match` poderia adicionar o valor de `Ok` ou retornar `Err`. A versão com `?` concentra essas duas ações em uma linha. `collect()` usa a implementação de `FromIterator` de `Result` para realizar essa mesma política de parada. Qualquer log, chamada HTTP ou gravação feita antes da falha continua realizada. Uma importação que exige atomicidade no banco precisa de uma transação própria.",
      ],
    },
    {
      id: "sintese",
      title: "Contratos e composição no desenho de tipos",
      blocks: [
        "Uma `struct` reúne valores. Um `enum` declara alternativas conhecidas. Um newtype cria uma fronteira entre valores de mesma representação. Uma trait expressa uma capacidade compartilhada e um bound seleciona onde ela é exigida.",
        "Implementações condicionais liberam operações para combinações compatíveis. Wrappers podem manter o contrato enquanto alteram o comportamento e métodos padrão oferecem operações que se apoiam nas capacidades já implementadas. A escolha entre esses recursos depende dos valores que precisam ser compostos, da política que o contrato comunica e dos efeitos que o consumidor deve conseguir observar.",
      ],
    },
  ],
} satisfies LessonContent
