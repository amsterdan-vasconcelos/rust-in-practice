import type { LessonContent } from "../model"

export default {
  description: "O despacho estático e o dinâmico oferecem formas diferentes de escolher a implementação de uma operação.",
  glossary: ["trait", "generics", "ownership", "arc", "async"],
  sections: [
    {
      id: "tres-assinaturas",
      title: "Três assinaturas para uma capacidade",
      terms: ["Despacho estático", "Monomorfização", "Despacho dinâmico", "Vtable"],
      blocks: [
        "A função genérica e a versão com `impl Trait` no argumento usam despacho estático. A implementação é conhecida na compilação. O compilador pode gerar versões especializadas para os tipos usados, processo chamado monomorfização. Na versão `&dyn Notifier`, a chamada usa despacho dinâmico para selecionar a implementação em execução por meio de uma tabela de métodos, a vtable.",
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

fn notify_generic<T: Notifier>(value: &T) {
    value.send("Pedido aprovado");
}

fn notify_impl(value: &impl Notifier) {
    value.send("Pedido aprovado");
}

fn notify_dyn(value: &dyn Notifier) {
    value.send("Pedido aprovado");
}

fn mailer() -> impl Notifier {
    Email
}

fn main() {
    let email = mailer();
    let sms = Sms;
    notify_generic(&email);
    notify_impl(&sms);

    for channel in [&email as &dyn Notifier, &sms] {
        notify_dyn(channel);
    }
}`,
          output: "E-mail: Pedido aprovado\nSMS: Pedido aprovado\nE-mail: Pedido aprovado\nSMS: Pedido aprovado",
        },
        {
          kind: "diagram",
          caption: "O contrato é o mesmo. Muda o momento em que a chamada identifica a implementação.",
          paths: [
            ["&T ou &impl Notifier", "Tipo conhecido na compilação", "Método do tipo concreto"],
            ["&dyn Notifier", "Vtable da instância", "Método do tipo concreto"],
          ],
        },
        "Um parâmetro genérico nomeado pode relacionar argumentos, como `fn compare<T: Notifier>(a: &T, b: &T)`. Duas ocorrências de `&impl Notifier` em argumentos são independentes. No retorno, `-> impl Notifier` oculta um único tipo concreto escolhido pela função. O exemplo sempre produz `Email`. Retornar `Email` em um braço e `Sms` em outro não satisfaria essa assinatura.",
      ],
      references: [
        { title: "impl Trait em argumentos e no retorno", href: "https://doc.rust-lang.org/reference/types/impl-trait.html" },
        { title: "Trait objects e vtables", href: "https://doc.rust-lang.org/reference/types/trait-object.html" },
      ],
    },
    {
      id: "propriedade-e-compatibilidade",
      title: "Propriedade, compatibilidade e custo de uma fronteira",
      terms: ["Compatibilidade com dyn", "Trait object", "Box", "Arc"],
      blocks: [
        "`&dyn Notifier` empresta um valor e não exige alocação no heap por si só. `Box<dyn Notifier>` detém a posse do conteúdo. `Arc<dyn Notifier + Send + Sync>` permite posse compartilhada por contagem de referências atômica e exige as capacidades necessárias para compartilhar entre threads. Essas escolhas de propriedade são separadas da escolha de usar despacho dinâmico.",
        "Para ser usada com `dyn`, uma trait precisa cumprir as regras de compatibilidade da linguagem. Um método despachável não pode ter parâmetros de tipo próprios nem devolver o tipo concreto `Self`. Uma restrição `where Self: Sized` pode reservar esses métodos para valores concretos e manter os demais disponíveis no objeto. Uma restrição `Self: Sized` na trait inteira impede o objeto.",
        {
          kind: "excerpt",
          code: `trait Storage {
    fn get(&self, key: &str) -> Option<String>;

    fn empty() -> Self
    where
        Self: Sized;
}

fn read_one(store: &dyn Storage) -> Option<String> {
    store.get("a")
}`,
        },
        "O objeto pode chamar `get`, mas `empty` exige um tipo concreto. Pela mesma regra de compatibilidade, um método `async fn` nativo de uma trait não pode ser despachado por `dyn`. Uma interface dinâmica pode explicitar um futuro encaixotado no retorno. A crate `async-trait` pode produzir essa forma, com a alocação e as restrições de lifetimes e de `Send` correspondentes. Uma interface genérica pode usar o método assíncrono nativo sem exigir essa abordagem.",
        {
          kind: "table",
          caption: "Escolhas para um caso de uso de backend",
          columns: ["Dependência", "Quando faz sentido", "Custo a avaliar"],
          rows: [
            ["Tipo concreto", "Há um adaptador e seu tipo faz parte da decisão.", "A troca chega diretamente aos consumidores."],
            ["Genérico", "O caso de uso precisa aceitar implementações distintas com tipo conhecido.", "O parâmetro pode se propagar pelo estado e por funções que carregam o caso de uso."],
            ["Trait object", "A seleção ocorre por configuração em execução ou os valores precisam dividir uma coleção.", "O tipo concreto fica oculto na fronteira, e a chamada usa indireção."],
          ],
        },
        "O despacho estático pode favorecer inlining, mas especializações adicionais podem afetar compilação e tamanho de binário. O despacho dinâmico pode reduzir a propagação de parâmetros genéricos e o número de especializações. O impacto final depende do código e das otimizações. Em um serviço de ERP, a decisão também afeta como dependências e erros aparecem nas assinaturas.",
      ],
      references: [
        { title: "Compatibilidade com dyn na Rust Reference", href: "https://doc.rust-lang.org/reference/items/traits.html#dyn-compatibility" },
        { title: "Transformação de métodos assíncronos por async-trait", href: "https://docs.rs/async-trait/latest/async_trait/#explanation" },
      ],
    },
  ],
} satisfies LessonContent
