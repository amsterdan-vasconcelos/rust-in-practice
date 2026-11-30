import type { LessonContent } from "../model"

export default {
  description: "Wrappers preservam contratos enquanto acrescentam comportamento. Adaptadores de iteradores compõem o processamento da mesma forma.",
  glossary: ["trait", "generics", "iterators", "closures", "option", "map"],
  sections: [
    {
      id: "notificadores-em-camadas",
      title: "Registro e tempo de execução em camadas",
      terms: ["Wrapper", "Delegação"],
      blocks: [
        "`LoggedNotifier<T>` e `TimedNotifier<T>` guardam outro notificador em `inner`. Cada um só implementa `Notifier` quando o componente interno também oferece a capacidade. O código que usa o contrato continua chamando `send`.",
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
        {
          kind: "diagram",
          caption: "O temporizador cobre o trabalho do valor que contém. A ordem dos wrappers muda o trecho medido.",
          paths: [
            ["TimedNotifier", "LoggedNotifier", "Email"],
            ["LoggedNotifier", "TimedNotifier", "Email"],
          ],
        },
        "Na primeira composição, o tempo inclui o envio simulado e as mensagens de registro. Na segunda, o registro de abertura e fechamento fica fora da medição. O exemplo mede chamadas síncronas. Uma notificação real precisa definir falhas, métricas, tentativas e quais dados podem aparecer em logs.",
        "`BufReader<R>` também envolve outro valor. `Read::take(n)` entrega no máximo `n` bytes ao consumidor. Se o wrapper interno for um `BufReader`, ele pode ler bytes adicionais da fonte para seu buffer. O limite mede o que chega ao consumidor, e a ordem das camadas decide onde a leitura antecipada pode acontecer.",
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
        "A closure `|n| n * 2` recebe um valor e devolve o dobro. O predicado de `filter` recebe uma referência ao item, de modo que `*n` acessa o número. A cadeia descreve o trabalho. Os adaptadores só o executam quando um consumidor solicita elementos.",
        {
          kind: "program",
          code: `fn main() {
    let result: Vec<_> = (0..10).map(|n| n * 2).filter(|n| *n > 5).take(3).collect();
    println!("{result:?}");
}`,
          output: "[6, 8, 10]",
        },
        "`filter` descarta os resultados 0, 2 e 4. O `take(3)` aceita 6, 8 e 10 e encerra a coleta. Esse `take` limita elementos de um iterador. O `take` da seção anterior limita bytes de um leitor.",
      ],
      references: [{ title: "Adaptadores de Iterator", href: "https://doc.rust-lang.org/std/iter/trait.Iterator.html" }],
    },
    {
      id: "implementacao-de-map",
      title: "Um adaptador mínimo com MyMap",
      terms: ["FnMut", "DoubleEndedIterator", "Método padrão"],
      blocks: [
        "O adaptador guarda o iterador anterior e a closure. `FnMut(I::Item) -> B` admite uma closure que pode modificar seu estado a cada chamada. O tipo associado do novo iterador é `B`. Cada `next()` transforma um item existente e preserva `None` quando o iterador anterior termina.",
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
        "`collect` é um método padrão definido dentro de `Iterator`. Ele fica disponível quando `MyMap` implementa essa trait. Uma blanket implementation, por sua vez, fornece uma trait inteira a tipos que atendem um bound.",
        "O `Map` da biblioteca também pode percorrer de trás para frente quando o iterador interno implementa `DoubleEndedIterator`. Essa capacidade precisa de uma implementação própria. O `MyMap` mínimo do exemplo fornece só a direção normal.",
      ],
      references: [{ title: "Map e DoubleEndedIterator na biblioteca padrão", href: "https://doc.rust-lang.org/std/iter/struct.Map.html" }],
    },
  ],
} satisfies LessonContent
