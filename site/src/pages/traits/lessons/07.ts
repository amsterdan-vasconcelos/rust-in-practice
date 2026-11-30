import type { LessonContent } from "../model"

export default {
  description: "Enums modelam alternativas conhecidas. Traits expressam capacidades. Newtypes dão significado a valores que têm a mesma representação.",
  glossary: ["enum_match", "trait", "newtype", "vec", "generics"],
  sections: [
    {
      id: "variantes-e-implementacoes",
      title: "O conjunto de estados de um pedido",
      terms: ["Enum", "Match exaustivo", "Trait selada"],
      blocks: [
        "Um pedido pode estar pendente, enviado ou cancelado. Um `enum` declara esse conjunto de alternativas. Variantes podem carregar dados próprios, como o rastreamento de um envio. O `match` abaixo cobre cada variante explicitamente. Uma variante nova exige revisar esse `match`. Um braço curinga `_` já cobre novas variantes e pode esconder pontos que merecem revisão.",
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
        "O próprio enum pode implementar traits, como `Summary`. Um `Vec<OrderState>` guarda várias variantes porque elas pertencem ao mesmo tipo. Um `Vec<T>` comum exige um único tipo de elemento. Para reunir structs distintas que implementam `PaymentMethod`, uma possibilidade é `Vec<Box<dyn PaymentMethod>>`. Nesse caso, os elementos têm o mesmo tipo de caixa, que pode conter diferentes tipos concretos.",
        "Já um contrato de armazenamento pode receber implementações novas em outras crates quando sua API permite. Uma trait também pode ser selada, por exemplo exigindo uma supertrait inacessível fora da crate. Nesse caso, a biblioteca controla quem pode implementá-la.",
      ],
      references: [{ title: "Tipos enumerados na Rust Reference", href: "https://doc.rust-lang.org/reference/items/enumerations.html" }],
    },
    {
      id: "extensoes-e-tipos-locais",
      title: "Estender um tipo e distinguir IDs de domínio",
      terms: ["Extension trait", "Orphan rule", "Newtype", "Type alias"],
      blocks: [
        "Uma extension trait é uma trait que acrescenta métodos a um tipo existente. O exemplo define `CustomerCode` localmente para estender `str`. A trait precisa estar em escopo para que a chamada por método a encontre.",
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
        "A coerência evita implementações incompatíveis para a mesma combinação de trait e tipo. A orphan rule deixa uma crate implementar sua trait local para um tipo externo, como no exemplo. Para pares não genéricos ou com tipos concretos, implementar uma trait externa para um tipo inteiramente externo fica fora dessa regra. `Names` é local e permite implementar `Display` sem mudar `Vec<String>`. A Rust Reference detalha as condições adicionais para parâmetros genéricos.",
        "`UserId` e `ProductId` armazenam o mesmo tipo numérico, mas o compilador consegue distinguir um do outro. Um alias como `type UserId = u64` apenas dá outro nome ao tipo existente. Em uma função de CRM que recebe `UserId`, o newtype impede que um `ProductId` passe por engano.",
      ],
      references: [{ title: "Coerência e orphan rule na Rust Reference", href: "https://doc.rust-lang.org/reference/items/implementations.html#trait-implementation-coherence" }],
    },
  ],
} satisfies LessonContent
