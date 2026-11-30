import type { LessonContent } from "../model"

export default {
  description: "Quando o Rust descobre se o aviso será enviado por e-mail ou SMS? A assinatura da função muda a resposta.",
  glossary: ["trait", "generics", "ownership", "arc", "async"],
  sections: [
    {
      id: "tres-assinaturas",
      title: "Três assinaturas para uma capacidade",
      terms: ["Despacho estático", "Monomorfização", "Despacho dinâmico", "Vtable"],
      blocks: [
        "O aviso continua sendo `Pedido aprovado`. Desta vez, a loja pode escolher o canal por configuração ou guardar dois canais numa lista. Vamos olhar três funções que chamam o mesmo `send` e ver quando cada uma descobre qual implementação usar.",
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
        "Nas duas primeiras chamadas, o compilador conhece o tipo que chega. Ele pode gerar uma versão da função para cada tipo usado, processo chamado monomorfização. Como o método fica escolhido na compilação, chamamos isso de despacho estático. Tanto `<T: Notifier>` quanto `&impl Notifier` no argumento usam essa forma.",
        "Agora acompanhe o laço. As referências a `Email` e `Sms` entram na mesma lista porque passam a ter o tipo `&dyn Notifier`. Esse empréstimo carrega acesso ao valor e à vtable, a tabela que aponta para os métodos dele. Cada passagem pelo laço usa a tabela do canal correspondente. Essa escolha em execução é o despacho dinâmico.",
        {
          kind: "diagram",
          caption: "O contrato é o mesmo. Muda o momento em que a chamada identifica a implementação.",
          paths: [
            ["&T ou &impl Notifier", "Tipo conhecido na compilação", "Método do tipo concreto"],
            ["&dyn Notifier", "Vtable da instância", "Método do tipo concreto"],
          ],
        },
        "Quando dois argumentos precisam ter o mesmo tipo, dê um nome a ele. Em `fn compare<T: Notifier>(a: &T, b: &T)`, ambos usam `T`. Se cada argumento for escrito como `&impl Notifier`, as escolhas são independentes.",
        "No retorno, a leitura muda. `mailer() -> impl Notifier` diz que a função escolhe um tipo concreto e revela ao chamador apenas a capacidade de notificar. Aqui esse tipo é sempre `Email`. Se tentássemos retornar `Email` de um braço e `Sms` do outro, faltaria um tipo concreto comum.",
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
        "Se a função só precisa usar o canal durante a chamada, `&dyn Notifier` empresta o valor e essa referência não exige alocação no heap por si só. Para guardar o valor com um único dono, `Box<dyn Notifier>` dá à caixa a posse do conteúdo.",
        "Se várias partes do serviço precisam compartilhar a posse entre threads, `Arc<dyn Notifier + Send + Sync>` usa uma contagem de referências atômica. Os bounds `Send` e `Sync` exigem, respectivamente, que o valor possa ser enviado e que referências a ele possam ser compartilhadas entre threads. Primeiro decida quem precisa manter o canal. Depois veja se o despacho dinâmico ajuda nessa fronteira.",
        "Dá para usar qualquer trait com `dyn`? A tabela precisa apontar para operações despacháveis sem conhecer o tipo concreto na assinatura da chamada. Por isso um método despachável não pode ter parâmetros de tipo próprios nem retornar o próprio `Self`. Veja a diferença entre as duas operações de `Storage`.",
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
        "Em `read_one`, podemos chamar `get` porque a operação recebe a referência e devolve o mesmo tipo de resultado para qualquer implementação. Já `empty()` é uma função associada que constrói o tipo concreto. `where Self: Sized` reserva essa função para o uso com tipos de tamanho conhecido, preservando o acesso a `get` pelo objeto. Se exigíssemos `Self: Sized` na trait inteira, `dyn Storage` ficaria indisponível.",
        "Uma chamada assíncrona acrescenta outra peça. O `async fn` nativo de uma trait devolve um futuro cujo tipo concreto fica oculto e não é despachável por `dyn`. Uma API dinâmica pode declarar um futuro encaixotado no retorno. A crate `async-trait` pode gerar essa forma, com a alocação e as condições de lifetimes e de `Send` correspondentes. Com uma interface genérica, a função pode usar o `async fn` nativo diretamente.",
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
        "Imagine um serviço que escolhe o repositório ao subir. Se ele usa um único adaptador conhecido, o tipo concreto pode bastar. Se cada aplicação escolhe um tipo conhecido ao compilar, o genérico dá essa liberdade, mas o parâmetro pode aparecer no estado do serviço e em outras funções. Se a escolha chega pela configuração em execução, o objeto de trait pode concentrá-la na montagem do serviço.",
        "O compilador pode fazer inlining quando conhece o método, e especializações extras podem também aumentar o tempo de compilação ou o binário. O despacho dinâmico chama o método por indireção e pode reduzir o número de especializações. O efeito depende de quanto código usa essa fronteira e das otimizações aplicadas.",
      ],
      references: [
        { title: "Compatibilidade com dyn na Rust Reference", href: "https://doc.rust-lang.org/reference/items/traits.html#dyn-compatibility" },
        { title: "Transformação de métodos assíncronos por async-trait", href: "https://docs.rs/async-trait/latest/async_trait/#explanation" },
      ],
    },
  ],
} satisfies LessonContent
