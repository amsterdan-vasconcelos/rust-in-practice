import type { LessonContent } from "../model"

export default {
  description: "Acompanhe os estados de um pedido e veja por que dois IDs com o mesmo número podem precisar de tipos diferentes.",
  glossary: ["enum_match", "trait", "newtype", "vec", "generics"],
  sections: [
    {
      id: "variantes-e-implementacoes",
      title: "O conjunto de estados de um pedido",
      terms: ["Enum", "Match exaustivo", "Trait selada"],
      blocks: [
        "Quando um pedido aparece no painel da loja, queremos dizer se ele aguarda envio, já foi enviado ou foi cancelado. O rastreamento só faz sentido no pedido enviado, e o motivo aparece no cancelado. Um `enum` permite guardar os dados de cada caso junto com o estado.",
        {
          kind: "program",
          code: `enum OrderState {
    Pending,
    Shipped { tracking: String },
    Cancelled { reason: String },
}

trait Summary {
    fn summary(&self) -> String;
}

impl Summary for OrderState {
    fn summary(&self) -> String {
        match self {
            Self::Pending => String::from("Aguardando envio"),
            Self::Shipped { tracking } => format!("Enviado: {tracking}"),
            Self::Cancelled { reason } => format!("Cancelado: {reason}"),
        }
    }
}

fn main() {
    let states = [
        OrderState::Pending,
        OrderState::Shipped {
            tracking: "BR42".into(),
        },
        OrderState::Cancelled {
            reason: "estoque indisponível".into(),
        },
    ];
    for state in states {
        println!("{}", state.summary());
    }
}`,
          output: "Aguardando envio\nEnviado: BR42\nCancelado: estoque indisponível",
        },
        "Veja como `summary()` usa `match` para escolher a mensagem. Em `Shipped`, o padrão retira o código de rastreamento. Em `Cancelled`, ele retira o motivo. Se surgir um estado novo e o `match` listar todos os braços, o compilador pede que você trate o novo caso. Um braço curinga `_` já o cobre, então você pode deixar de receber esse aviso.",
        "Quem implementa `Summary` é o próprio `OrderState`. Por isso um `Vec<OrderState>` pode conter pedidos de vários estados. O vetor tem um único tipo de elemento, e cada pedido escolhe a sua variante.",
        "Na aula de pagamentos, `Card` e `Pix` eram tipos diferentes. Para guardar essas implementações de um mesmo contrato lado a lado, uma opção é um vetor como `Vec<Box<dyn PaymentMethod>>`, para uma trait compatível com `dyn`. Cada elemento é uma caixa do mesmo tipo, embora o valor de dentro possa variar. Voltaremos a `dyn` na aula 9.",
        "A lista de variantes de `OrderState` vive na definição do enum. Já uma biblioteca que publica um contrato de armazenamento pode permitir que outras crates acrescentem implementações. Quando a biblioteca precisa controlar quem implementa o contrato, pode usar uma trait selada, por exemplo exigindo uma trait auxiliar inacessível de fora.",
      ],
      references: [{ title: "Tipos enumerados na Rust Reference", href: "https://doc.rust-lang.org/reference/items/enumerations.html" }],
    },
    {
      id: "extensoes-e-tipos-locais",
      title: "Estender um tipo e distinguir IDs de domínio",
      terms: ["Extension trait", "Orphan rule", "Newtype", "Type alias"],
      blocks: [
        "Agora imagine que o código de um cliente vem de um cadastro com espaços e letras minúsculas. Seria prático escrever `\" crm-42 \".normalized()` no ponto em que esse texto chega. Como acrescentar esse método a `str`, um tipo que já existe?",
        "Veja o módulo `extension`. Ele define a operação em `CustomerCode` e implementa a trait para `str`. Uma trait usada assim é uma extension trait. O `use` traz `CustomerCode` para o escopo em que a chamada por método acontece.",
        {
          kind: "program",
          code: `use std::fmt;

mod extension {
    pub trait CustomerCode {
        fn normalized(&self) -> String;
    }

    impl CustomerCode for str {
        fn normalized(&self) -> String {
            self.trim().to_ascii_uppercase()
        }
    }
}

use crate::extension::CustomerCode;

struct Names(Vec<String>);

impl fmt::Display for Names {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.0.join(", "))
    }
}

struct UserId(u64);
struct ProductId(u64);

fn main() {
    let names = Names(vec!["Lia".into(), "Rui".into()]);
    let user = UserId(42);
    let product = ProductId(42);

    println!("{}", " crm-42 ".normalized());
    println!("{names}");
    println!("Usuário {}, produto {}", user.0, product.0);
}`,
          output: "CRM-42\nLia, Rui\nUsuário 42, produto 42",
        },
        "A primeira linha do resultado, `CRM-42`, vem desse método. A segunda, `Lia, Rui`, vem de `Display` para `Names`. Por que criamos `Names` em volta do vetor? `Display` e `Vec<String>` vêm de fora da nossa crate. Para esse par concreto, precisamos que a trait ou o tipo seja nosso.",
        "Essa é a orphan rule, parte das regras de coerência que evitam implementações incompatíveis. Por isso podemos implementar `CustomerCode` para `str`, já que a trait é local. Também podemos implementar `Display` para `Names`, já que o tipo é local. A Rust Reference detalha as condições adicionais quando entram parâmetros genéricos.",
        "Os dois IDs da última linha carregam o número `42`. Se uma função precisa receber um usuário, `UserId(42)` e `ProductId(42)` continuam sendo tipos diferentes. Esse padrão de envolver um valor em um tipo próprio recebe o nome de newtype. Um alias como `type UserId = u64` daria outro nome ao número e permitiria a troca por engano.",
      ],
      references: [{ title: "Coerência e orphan rule na Rust Reference", href: "https://doc.rust-lang.org/reference/items/implementations.html#trait-implementation-coherence" }],
    },
  ],
} satisfies LessonContent
