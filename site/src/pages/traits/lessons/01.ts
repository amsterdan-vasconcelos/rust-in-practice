import type { LessonContent } from "../model"

export default {
  description: "O pedido foi aprovado. Como avisar o cliente por e-mail ou SMS com a mesma função?",
  glossary: ["trait", "generics", "ownership", "strings"],
  sections: [
    {
      id: "contrato-e-implementacao",
      title: "Um contrato para notificações",
      terms: ["Trait", "Implementação", "Receptor"],
      blocks: [
        "Imagine que uma loja envia o aviso de pedido aprovado por e-mail ou SMS. Cada canal entrega a mensagem do seu jeito. Para a função que avisa o cliente, basta que o canal escolhido saiba enviar uma mensagem.",
        "Vamos chamar essa capacidade de `Notifier`. Em Rust, uma `trait` descreve o que um tipo precisa oferecer. Aqui ela pede um método, `send`. Observe como os dois canais respondem à mesma mensagem. Para podermos acompanhar o exemplo no terminal, cada canal imprime a própria entrega.",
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
        "Comece por `impl Notifier for Email`. Leia como “implemente `Notifier` para `Email`”. Dentro do bloco escrevemos como o e-mail envia a mensagem. O bloco de `Sms` segue a mesma assinatura e muda o corpo do método.",
        "Em `email.send(...)`, quem está antes do ponto recebe a chamada. É o receptor. O método escreve `&self` para tomar esse valor emprestado e `message: &str` para tomar o texto emprestado. Depois do envio, quem chamou ainda pode usar o e-mail e a mensagem.",
        "Uma função associada como `Email::new()` é chamada a partir do tipo. Se acrescentássemos esse construtor, ele poderia devolver um `Email` sem receber um valor existente. Nesse retorno, `Self` com maiúscula seria outro jeito de escrever o tipo da implementação.",
      ],
      references: [{ title: "Traits e itens associados na Rust Reference", href: "https://doc.rust-lang.org/reference/items/traits.html" }],
    },
    {
      id: "tipo-concreto-e-bound",
      title: "O que muda quando a função recebe um contrato",
      terms: ["Trait bound", "Empréstimo"],
      blocks: [
        "Volte ao ponto em que o pedido é aprovado. Se a loja oferecesse apenas e-mail, a função poderia receber `&Email`. Com a chegada do SMS, vale perguntar o que o corpo da função usa. Ele só chama `send`, exatamente o método que os dois canais têm em comum.",
        {
          kind: "excerpt",
          code: `fn notify_customer<T: Notifier>(notifier: &T) {
    notifier.send("Pedido aprovado");
}`,
        },
        "Leia a assinatura por partes. O `T` é um nome para o tipo que chega na chamada. `&T` empresta o valor desse tipo. E `T: Notifier` é a condição que o compilador verifica para permitir a chamada. Essa condição sobre o tipo recebe o nome de `trait bound`.",
        "Em `notify_customer(&Email)`, o tipo é `Email`. Em `notify_customer(&Sms)`, é `Sms`. Se a loja adicionar outro canal, basta que ele implemente `Notifier` para entrar no mesmo fluxo. Já uma função que configura cabeçalhos de e-mail tem um motivo para receber `Email` diretamente.",
        "O nosso `send` só imprime texto. Num envio real, pense no que a loja deve fazer se o serviço estiver fora do ar. A resposta a essa pergunta ajuda a decidir como o contrato vai comunicar falhas.",
      ],
    },
  ],
} satisfies LessonContent
