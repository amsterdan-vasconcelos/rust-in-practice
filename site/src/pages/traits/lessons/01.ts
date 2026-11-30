import type { LessonContent } from "../model"

export default {
  description: "Um contrato de notificação mostra como tipos distintos expõem a mesma capacidade e como uma função passa a depender dela.",
  glossary: ["trait", "generics", "ownership", "strings"],
  sections: [
    {
      id: "contrato-e-implementacao",
      title: "Um contrato para notificações",
      terms: ["Trait", "Implementação", "Receptor"],
      blocks: [
        "Uma trait descreve capacidades que tipos diferentes podem oferecer. O contrato de `Notifier` diz que existe uma operação de envio que recebe uma mensagem emprestada. E-mail e SMS decidem separadamente como executar essa operação. O exemplo simula as duas entregas no terminal.",
        {
          kind: "program",
          code: `trait Notifier {
    fn send(&self, message: &str);
}

struct Email;
struct Sms;

impl Notifier for Email {
    fn send(&self, message: &str) {
        println!("E-mail: {message}");
    }
}

impl Notifier for Sms {
    fn send(&self, message: &str) {
        println!("SMS: {message}");
    }
}

fn notify_customer<T: Notifier>(notifier: &T) {
    notifier.send("Pedido aprovado");
}

fn main() {
    notify_customer(&Email);
    notify_customer(&Sms);
}`,
          output: "E-mail: Pedido aprovado\nSMS: Pedido aprovado",
        },
        "`trait Notifier` nomeia o contrato. `impl Notifier for Email` fornece a implementação para o tipo concreto `Email`. Em `send(&self, ...)`, `self` é o receptor do método e `&self` empresta o valor para leitura. A mensagem tem tipo `&str`, uma referência a texto. Nenhum desses empréstimos transfere a posse.",
        "Uma função associada como `Email::new()` pode construir um valor sem receber um existente. Já `email.send(...)` usa o e-mail como receptor. `Self`, com inicial maiúscula, representa o tipo da implementação e pode aparecer no retorno de um construtor.",
      ],
      references: [{ title: "Traits e itens associados na Rust Reference", href: "https://doc.rust-lang.org/reference/items/traits.html" }],
    },
    {
      id: "tipo-concreto-e-bound",
      title: "O que muda quando a função recebe um contrato",
      terms: ["Trait bound", "Empréstimo"],
      blocks: [
        "`fn notify_customer(notifier: &Email)` aceita um empréstimo de `Email`. Na versão genérica, `T` representa o tipo concreto escolhido para cada chamada, e a restrição `T: Notifier` exige a capacidade de envio. A função recebe `&T`, um empréstimo desse valor. Para cada chamada, o compilador verifica se o tipo implementa a trait.",
        {
          kind: "table",
          caption: "A necessidade da função orienta a assinatura",
          columns: ["Entrada", "O que a função pode exigir"],
          rows: [
            ["`&Email`", "Uma implementação concreta, incluindo operações próprias de Email."],
            ["`&T` com `T: Notifier`", "O contrato Notifier, oferecido por Email, Sms e outros tipos compatíveis."],
          ],
        },
        "Implementar a mesma trait mantém `Email` e `Sms` como tipos distintos. A generalização serve ao e-commerce quando a regra de aprovação de pedido precisa usar canais alternativos. Um adaptador que só configura cabeçalhos de e-mail pode depender diretamente de `Email`. Em uma integração real, o contrato também precisa representar falhas de envio.",
      ],
    },
  ],
} satisfies LessonContent
