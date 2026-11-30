import type { LessonContent } from "../model"

export default {
  description: "Um serviço de pagamentos delega a operação ao meio escolhido e exige apenas as capacidades que usa.",
  glossary: ["trait", "generics", "ownership"],
  sections: [
    {
      id: "meios-e-capacidades",
      title: "Capacidades de cada meio de pagamento",
      terms: ["Composição", "Herança"],
      blocks: [
        "Herança modela uma especialização a partir de um tipo base. Composição monta um valor a partir de outros valores. No exemplo, um serviço contém um meio de pagamento e encaminha a operação para ele. As traits descrevem capacidades sem exigir uma hierarquia de tipos.",
        {
          kind: "table",
          caption: "Regras do sistema fictício",
          columns: ["Meio", "Pay", "Refund", "Installment"],
          rows: [["Cartão", "Sim", "Sim", "Sim"], ["Pix", "Sim", "Sim", "—"], ["Dinheiro", "Sim", "—", "—"]],
        },
        "A tabela define regras deste exemplo, que podem diferir das condições oferecidas por outros sistemas. Um contrato único com todas as operações obrigaria tipos sem uma capacidade a inventar um comportamento. Uma trait ampla demais pode criar o mesmo problema de uma hierarquia que impõe métodos aos tipos errados.",
      ],
    },
    {
      id: "servico-delegado",
      title: "Um serviço composto pelo meio de pagamento",
      blocks: [
        "O campo `method: T` guarda o meio de pagamento por valor. No bloco `impl<T: Pay> PaymentService<T>`, o bound libera `execute` para serviços cujo meio sabe pagar. `self.method.pay()` é a delegação. A função `split` tem seu próprio bound porque precisa de parcelamento.",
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
        "O fluxo de checkout pode exigir só `Pay`. A etapa de parcelamento pode exigir `Installment` no ponto em que essa opção é oferecida. O exemplo representa apenas a delegação, com operações simuladas.",
      ],
    },
    {
      id: "rejeicao-pelo-compilador",
      title: "Uma capacidade ausente aparece na compilação",
      blocks: [
        "A chamada abaixo falha de propósito. Para executar `split` com `&Pix`, o compilador teria de encontrar `impl Installment for Pix`. A ausência dessa implementação impede a chamada.",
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
      ],
      references: [{ title: "Restrições de traits na Rust Reference", href: "https://doc.rust-lang.org/reference/trait-bounds.html" }],
    },
  ],
} satisfies LessonContent
