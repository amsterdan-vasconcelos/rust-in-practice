import type { LessonContent } from "../model"

export default {
  description: "Uma linha inválida deve parar a importação? Veja como o tipo escolhido em collect() expressa essa decisão.",
  glossary: ["iterators", "result", "option", "map", "question_mark", "fallible_conversion"],
  sections: [
    {
      id: "coletar-todas-ou-parar",
      title: "O destino muda quais itens são processados",
      terms: ["Coleta com falha", "Interrupção na primeira falha"],
      blocks: [
        "Imagine uma importação que recebe três quantidades em texto, `12`, `invalido` e `36`. A tentativa de converter cada entrada devolve um `Result`. Agora a loja tem uma escolha. Ela quer saber o que aconteceu com cada linha ou já pode parar no primeiro erro?",
        "Observe as duas chamadas a `collect()`. A primeira usa um vetor de resultados. A segunda usa um resultado que pode conter um vetor. Para enxergar onde a segunda para, o exemplo imprime cada entrada que chega à conversão nessa cadeia.",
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
        "Leia os tipos de fora para dentro. Em `Vec<Result<u32, _>>`, o destino é um vetor. Cada `Ok` ou `Err` ocupa uma posição, então a primeira coleta guarda as três respostas. Em `Result<Vec<u32>, _>`, o destino é um `Result`. Ele devolve `Err` assim que encontra a falha. Só devolve `Ok` com o vetor se todos os itens forem válidos.",
        {
          kind: "diagram",
          caption: "O vetor mantém as três respostas. Result encerra o consumo no primeiro erro.",
          paths: [
            ["Vec de resultados", "12 → falha → 36", "Três resultados"],
            ["Result de vetor", "12 → falha", "Erro de conversão"],
          ],
        },
        "A saída mostra as tentativas de converter `12` e `invalido` na segunda coleta. O texto `36` nunca chega à closure dessa cadeia. Enquanto todos os itens derem certo, o tipo dentro de `Ok` decide como juntá-los. No exemplo com `Result<HashSet<_>, _>`, dois valores iguais ocupam uma única posição no conjunto.",
        "Com `Option<Vec<_>>`, a pergunta muda para “cada item tem um valor?”. O primeiro `None` interrompe a coleta e vira o resultado da cadeia. Esses exemplos adaptam a discussão de Matthias Endler sobre a coleta que muda de comportamento conforme o destino.",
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
        "Vamos aplicar as duas políticas ao cadastro de produtos. O código do produto deve ter algum conteúdo depois de remover os espaços das pontas. `TryFrom<&str>` concentra essa regra em um lugar. Veja por onde passam `A1`, a entrada vazia e `B2`.",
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
        "Para corrigir todos os erros de uma planilha de uma vez, guarde um vetor de resultados. Cada resposta mantém a posição da linha correspondente. Se o objetivo é obter um lote só quando todas as linhas estiverem válidas, `Result<Vec<_>, _>` devolve a primeira rejeição.",
        "Compare essa segunda coleta com o laço de `validate`. Dentro de `products.push(ProductCode::try_from(entry)?)`, o `?` deixa seguir o código validado ou retorna o erro. Um `match` poderia escrever os dois caminhos separadamente. `collect()` aplica a mesma política de parada pela implementação de `FromIterator` para `Result`.",
        "Neste exemplo, o laço só constrói valores em memória. Se ele já tivesse escrito uma linha no banco ou chamado um serviço antes da falha, o erro não desfaria esse efeito. Uma importação que exige gravação atômica precisa tratar isso numa transação do banco.",
      ],
    },
    {
      id: "sintese",
      title: "Contratos e composição no desenho de tipos",
      blocks: [
        "Volte à loja por um momento. O estado do pedido cabe em um enum quando a lista de estados é conhecida. Um código de produto ganha um tipo próprio quando precisa passar por validação. Para enviar avisos por canais que podem mudar, a função pede a capacidade de `Notifier`. Cada escolha nasce de algo que o código precisa representar ou fazer.",
        "No importador, a assinatura do destino de `collect()` já diz se veremos todas as tentativas ou só a primeira falha. Em outros pontos, um bound habilita uma operação para os tipos certos, ou um wrapper acrescenta comportamento a uma operação existente. Ao ler a próxima assinatura em Rust, siga os valores. Veja o que cada parte pede, o que devolve e em que ponto uma falha pode mudar o percurso.",
      ],
    },
  ],
} satisfies LessonContent
