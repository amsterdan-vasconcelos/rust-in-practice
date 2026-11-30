import type { LessonContent } from "../model"

export default {
  description: "Acrescente logs e medição de tempo ao envio de um aviso. Depois, use a mesma ideia para transformar um iterador.",
  glossary: ["trait", "generics", "iterators", "closures", "option", "map"],
  sections: [
    {
      id: "notificadores-em-camadas",
      title: "Registro e tempo de execução em camadas",
      terms: ["Wrapper", "Delegação"],
      blocks: [
        "Volte ao aviso de pedido aprovado. O envio já funciona, mas agora a loja quer registrar quando ele começa e termina. E se também quisermos medir quanto tempo a chamada leva? Podemos encaixar essas duas operações ao redor de `Email`.",
        "Cada camada guarda o notificador anterior em `inner` e chama o `send` dele. Um tipo que envolve outro desse jeito é chamado de `wrapper`. Siga as chamadas a partir do `main` para descobrir quando cada mensagem chega ao terminal.",
        {
          kind: "program",
          code: `use std::time::Instant;

trait Notifier {
    fn send(&self, message: &str);
}

struct Email;
impl Notifier for Email {
    fn send(&self, message: &str) {
        println!("E-mail: {message}");
    }
}

struct LoggedNotifier<T> {
    inner: T,
}
impl<T: Notifier> Notifier for LoggedNotifier<T> {
    fn send(&self, message: &str) {
        println!("Início do envio");
        self.inner.send(message);
        println!("Fim da chamada de envio");
    }
}

struct TimedNotifier<T> {
    inner: T,
}
impl<T: Notifier> Notifier for TimedNotifier<T> {
    fn send(&self, message: &str) {
        let start = Instant::now();
        self.inner.send(message);
        let _elapsed = start.elapsed();
        println!("Medição concluída");
    }
}

fn main() {
    let notifier = TimedNotifier {
        inner: LoggedNotifier { inner: Email },
    };
    notifier.send("Pedido aprovado");
}`,
          output: "Início do envio\nE-mail: Pedido aprovado\nFim da chamada de envio\nMedição concluída",
        },
        "`TimedNotifier` inicia o relógio e chama o `send` de `LoggedNotifier`. A camada de log registra o início, chama `Email` e registra o fim. Só quando ela retorna a camada de fora encerra a medição.",
        {
          kind: "diagram",
          caption: "O temporizador cobre o trabalho do valor que contém. A ordem dos wrappers muda o trecho medido.",
          paths: [
            ["TimedNotifier", "LoggedNotifier", "Email"],
            ["LoggedNotifier", "TimedNotifier", "Email"],
          ],
        },
        "Se invertermos as camadas, as mensagens de abertura e fechamento ficam fora da medição. O contrato `Notifier` continua igual nas duas montagens. `impl<T: Notifier>` garante que cada camada possa encaminhar o envio para o que estiver em `inner`.",
        "Aqui medimos uma chamada síncrona e usamos logs simples para enxergar a ordem. Um envio real precisa decidir como registrar falhas e tentativas, além de quais dados do cliente podem aparecer nos logs.",
        "O artigo de Matthias Endler usa outra dupla de camadas. `BufReader<R>` guarda bytes em um buffer para reduzir leituras da fonte. `Read::take(n)` limita o que o consumidor recebe a `n` bytes. Se o buffer está por dentro do limite, ele ainda pode ler bytes adicionais da fonte. A posição da camada decide onde vale o limite.",
      ],
      references: [
        { title: "BufReader na biblioteca padrão", href: "https://doc.rust-lang.org/std/io/struct.BufReader.html" },
        { title: "Read::take na biblioteca padrão", href: "https://doc.rust-lang.org/std/io/trait.Read.html#method.take" },
      ],
    },
    {
      id: "pipeline-preguicoso",
      title: "Adaptadores de iteração trabalham sob demanda",
      terms: ["Avaliação lazy", "Closure", "Iterator::take"],
      blocks: [
        "Dá para encaixar operações desse jeito também no percurso de uma lista. Vamos dobrar os números de um intervalo, descartar os resultados pequenos e guardar os três primeiros que sobrarem. Observe em que momento a cadeia começa a pedir valores.",
        {
          kind: "program",
          code: `fn main() {
    let result: Vec<_> = (0..10).map(|n| n * 2).filter(|n| *n > 5).take(3).collect();
    println!("{result:?}");
}`,
          output: "[6, 8, 10]",
        },
        "Ao pedir o primeiro item, o consumidor aciona a cadeia. `map` usa a função curta `|n| n * 2` para dobrar cada número. Esse tipo de função se chama closure. `filter` recebe uma referência ao número dobrado, então `*n` acessa o valor usado na comparação.",
        "O filtro passa por `0`, `2` e `4` antes de aceitar `6`. Depois vêm `8` e `10`. A coleta para porque `take(3)` limita quantos itens chegam ao vetor. Na seção anterior, `take` limitava bytes. Aqui limita elementos.",
        "Sem um consumidor como `collect()`, montar esses adaptadores só descreve o percurso. O trabalho acontece à medida que alguém pede itens. Esse comportamento é chamado de avaliação preguiçosa.",
      ],
      references: [{ title: "Adaptadores de Iterator", href: "https://doc.rust-lang.org/std/iter/trait.Iterator.html" }],
    },
    {
      id: "implementacao-de-map",
      title: "Um adaptador mínimo com MyMap",
      terms: ["FnMut", "DoubleEndedIterator", "Método padrão"],
      blocks: [
        "Para ver onde o trabalho acontece, vamos escrever uma versão pequena de `map`. `MyMap` guarda duas coisas, o iterador original e a função que transforma cada item. No exemplo, o intervalo entrega `1`, `2` e `3`, e a função multiplica cada um por dez.",
        {
          kind: "program",
          code: `struct MyMap<I, F> {
    inner: I,
    transform: F,
}

impl<I, F, B> Iterator for MyMap<I, F>
where
    I: Iterator,
    F: FnMut(I::Item) -> B,
{
    type Item = B;

    fn next(&mut self) -> Option<Self::Item> {
        self.inner.next().map(&mut self.transform)
    }
}

fn main() {
    let mapped = MyMap {
        inner: 1..=3,
        transform: |n| n * 10,
    };
    println!("{:?}", mapped.collect::<Vec<_>>());
}`,
          output: "[10, 20, 30]",
        },
        "Leia o `where` em duas etapas. `I: Iterator` permite pedir um item ao iterador interno. `F: FnMut(I::Item) -> B` permite chamar a função com esse item e obter um valor `B`. O nome `FnMut` admite uma closure que modifica o próprio estado entre chamadas.",
        "O novo iterador entrega esse `B`, por isso declara `type Item = B`. A cada `next()`, ele aplica a função ao conteúdo de `Some`. Quando o intervalo devolve `None`, o `map` do `Option` devolve `None` também.",
        "Por que podemos chamar `collect()` sem escrevê-lo em `MyMap`? O método já vem com uma implementação padrão dentro de `Iterator`. Uma blanket implementation, como vimos na aula anterior, é a regra que aplica uma trait a todos os tipos que cumprem uma condição.",
        "O `Map` da biblioteca padrão ainda oferece leitura de trás para frente quando o iterador de origem implementa `DoubleEndedIterator` e a transformação atende ao bound. Isso pede outra implementação. O nosso `MyMap` só precisa avançar para produzir a saída de exemplo.",
      ],
      references: [{ title: "Map e DoubleEndedIterator na biblioteca padrão", href: "https://doc.rust-lang.org/std/iter/struct.Map.html" }],
    },
  ],
} satisfies LessonContent
