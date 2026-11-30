import type { LessonContent } from "../model"

export default {
  description: "Cartão, Pix e dinheiro pagam o pedido. Como oferecer parcelamento só onde ele faz sentido?",
  glossary: ["trait", "generics", "ownership"],
  sections: [
    {
      id: "meios-e-capacidades",
      title: "Capacidades de cada meio de pagamento",
      terms: ["Composição", "Herança"],
      blocks: [
        "Imagine o caixa de uma loja. Na hora de confirmar a compra, dinheiro, Pix e cartão servem ao mesmo propósito. Já quando o cliente pede três parcelas, neste exemplo só o cartão consegue atender.",
        "Uma forma de organizar o código é dar um nome a cada capacidade. `Pay` confirma o pagamento, `Refund` estorna e `Installment` parcela. A tabela mostra quais operações a loja fictícia oferece em cada meio.",
        {
          kind: "table",
          caption: "Regras do sistema fictício",
          columns: ["Meio", "Pay", "Refund", "Installment"],
          rows: [["Cartão", "Sim", "Sim", "Sim"], ["Pix", "Sim", "Sim", "—"], ["Dinheiro", "Sim", "—", "—"]],
        },
        "O que aconteceria se colocássemos todos os métodos em um contrato só? O pagamento em dinheiro teria de implementar até o parcelamento. Uma hierarquia de herança pode criar o mesmo problema quando o tipo base oferece a todos os tipos derivados uma operação que só alguns suportam.",
        "O serviço de checkout pode seguir por outro caminho. Ele guarda o meio escolhido e passa a cobrança para ele. Montar um valor com outro valor desse jeito é composição. Vamos ver como o serviço pede apenas a operação de que precisa.",
      ],
    },
    {
      id: "servico-delegado",
      title: "Um serviço composto pelo meio de pagamento",
      blocks: [
        "No código, `PaymentService` guarda o meio no campo `method: T`. Quando você cria o serviço com `Cash`, o campo contém aquele valor concreto. Na execução, `self.method.pay()` passa o trabalho ao meio guardado.",
        {
          kind: "excerpt",
          code: `impl<T: Pay> PaymentService<T> {
    fn execute(&self) {
        self.method.pay();
    }
}`,
        },
        "Esse é o mesmo corpo para cartão, Pix e dinheiro. No programa completo, veja como cada meio implementa `Pay` e como as outras operações ficam em contratos separados.",
        {
          kind: "program",
          code: `trait Pay {
    fn pay(&self);
}
trait Refund {
    fn refund(&self);
}
trait Installment {
    fn split(&self, count: u8);
}

struct Card;
struct Pix;
struct Cash;

impl Pay for Card {
    fn pay(&self) {
        println!("Cartão pago");
    }
}
impl Refund for Card {
    fn refund(&self) {
        println!("Cartão estornado");
    }
}
impl Installment for Card {
    fn split(&self, count: u8) {
        println!("Cartão em {count} parcelas");
    }
}

impl Pay for Pix {
    fn pay(&self) {
        println!("Pix pago");
    }
}
impl Refund for Pix {
    fn refund(&self) {
        println!("Pix estornado");
    }
}
impl Pay for Cash {
    fn pay(&self) {
        println!("Dinheiro recebido");
    }
}

struct PaymentService<T> {
    method: T,
}

impl<T: Pay> PaymentService<T> {
    fn execute(&self) {
        self.method.pay();
    }
}

fn split<T: Installment>(method: &T, count: u8) {
    method.split(count);
}

fn main() {
    PaymentService { method: Cash }.execute();
    PaymentService { method: Pix }.execute();
    PaymentService { method: Card }.execute();
    Pix.refund();
    Card.refund();
    split(&Card, 3);
}`,
          output: "Dinheiro recebido\nPix pago\nCartão pago\nPix estornado\nCartão estornado\nCartão em 3 parcelas",
        },
        "O bloco `impl<T: Pay> PaymentService<T>` é o que disponibiliza `execute` para meios que sabem pagar. Já `split` fica em uma função que pede `T: Installment`. Ao seguir a saída no terminal, você vê os três pagamentos, os dois estornos e, por fim, o parcelamento do cartão.",
        "Mesmo que o cartão saiba fazer tudo isso, o checkout que só confirma o pagamento pode continuar pedindo `Pay`. O requisito de parcelamento entra na etapa em que essa opção aparece para o cliente.",
      ],
    },
    {
      id: "rejeicao-pelo-compilador",
      title: "Uma capacidade ausente aparece na compilação",
      blocks: [
        "E se o código tentar parcelar via Pix mesmo assim? O exemplo abaixo faz essa chamada de propósito. Procure o bound de `split` e veja qual implementação seria necessária para que a chamada fosse aceita.",
        {
          kind: "invalid",
          code: `trait Installment {
    fn split(&self, count: u8);
}

struct Pix;

fn split<T: Installment>(payment: &T) {
    payment.split(3);
}

fn main() {
    split(&Pix);
}`,
          error: "E0277",
          output: "E0277 — Pix não implementa Installment.",
        },
        "O compilador aponta `E0277` porque `Pix` não implementa `Installment`. O erro aparece no ponto que pede essa capacidade, antes de qualquer tentativa de cobrança.",
      ],
      references: [{ title: "Restrições de traits na Rust Reference", href: "https://doc.rust-lang.org/reference/trait-bounds.html" }],
    },
  ],
} satisfies LessonContent
