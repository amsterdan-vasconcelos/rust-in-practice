import type { LessonContent } from "../model"

export default {
  description: "As necessidades de quem chama a função orientam a fronteira, as capacidades exigidas e a semântica dos métodos.",
  glossary: ["trait", "generics", "result", "serde", "ownership", "question_mark"],
  sections: [
    {
      id: "responsabilidades-do-contrato",
      title: "A migração precisa de leitura e escrita",
      terms: ["Coesão", "Cláusula where"],
      blocks: [
        "Uma trait de contexto poderia reunir consulta de clientes, persistência, e-mail e execução da aplicação. Um importador precisa ler de uma origem e gravar em um destino. Exigir uma trait que inclui disparo de e-mail e inicialização da aplicação acoplaria a migração a operações que ela não usa.",
        "Uma assinatura `fn migrate<T>(source: &T, destination: &mut T)` fixa o mesmo tipo concreto nos dois argumentos. Usar `S` e `D` permite ler de um arquivo e gravar em um repositório diferente. A cláusula `where` enumera os bounds em linhas separadas. `&S` é um empréstimo de leitura. `&mut D` dá acesso exclusivo para alterar o destino.",
        {
          kind: "program",
          code: `use std::collections::{HashMap, hash_map::Entry};

#[derive(Clone)]
struct Customer {
    id: u64,
    name: String,
}

#[derive(Debug)]
enum StoreError {
    Duplicate,
}

trait CustomerReader {
    fn customers(&self) -> Vec<Customer>;
}

trait CustomerWriter {
    fn insert(&mut self, customer: Customer) -> Result<(), StoreError>;
}

struct Export(Vec<Customer>);
impl CustomerReader for Export {
    fn customers(&self) -> Vec<Customer> {
        self.0.clone()
    }
}

#[derive(Default)]
struct MemoryStore(HashMap<u64, Customer>);

impl CustomerReader for MemoryStore {
    fn customers(&self) -> Vec<Customer> {
        self.0.values().cloned().collect()
    }
}

impl CustomerWriter for MemoryStore {
    fn insert(&mut self, customer: Customer) -> Result<(), StoreError> {
        match self.0.entry(customer.id) {
            Entry::Occupied(_) => Err(StoreError::Duplicate),
            Entry::Vacant(slot) => {
                slot.insert(customer);
                Ok(())
            }
        }
    }
}

trait CustomerRepository: CustomerReader + CustomerWriter {}

impl<T: CustomerReader + CustomerWriter> CustomerRepository for T {}

fn migrate<S, D>(source: &S, destination: &mut D) -> Result<(), StoreError>
where
    S: CustomerReader,
    D: CustomerWriter,
{
    for customer in source.customers() {
        destination.insert(customer)?;
    }
    Ok(())
}

fn report(repository: &impl CustomerRepository) {
    for customer in repository.customers() {
        println!("{}", customer.name);
    }
}

fn main() -> Result<(), StoreError> {
    let source = Export(vec![Customer {
        id: 1,
        name: "Lia".into(),
    }]);
    let mut store = MemoryStore::default();
    migrate(&source, &mut store)?;
    report(&store);
    println!("{:?}", migrate(&source, &mut store));
    Ok(())
}`,
          output: "Lia\nErr(Duplicate)",
        },
        "A migração do exemplo é síncrona e a leitura retorna um vetor direto. Um backend de produção que lê páginas de um serviço remoto pode precisar de erros de leitura, paginação e operações assíncronas. Como cada inserção do exemplo ocorre separadamente, uma falha depois da primeira gravação pode deixar uma migração parcial.",
      ],
      references: [{ title: "Thinking in Traits — contratos menores", href: "https://corrode.dev/blog/thinking-in-traits/" }],
    },
    {
      id: "coerencia-e-semantica",
      title: "Compor capacidades sem perder a semântica",
      terms: ["Supertrait", "Serialize", "Deserialize"],
      blocks: [
        "Em `trait CustomerRepository: CustomerReader + CustomerWriter`, as duas supertraits são requisitos para implementar o repositório. A declaração sozinha não oferece a trait a quem cumpre os requisitos. A blanket implementation abaixo dela fornece essa combinação de fato. A migração continua exigindo cada capacidade separadamente.",
        "Coesão importa mais que o número de métodos. Várias operações de leitura relacionadas cabem no mesmo contrato. Serde separa `Serialize` e `Deserialize` porque um DTO de saída pode apenas produzir JSON, enquanto um DTO de entrada precisa ser lido a partir dele. Em Axum, essa distinção pode refletir o que cada handler recebe e devolve.",
        "O verbo `insert` deste exemplo indica criação e falha em duplicidade. Um método chamado `save` poderia atualizar o existente, inserir automaticamente ou seguir outra regra documentada. O nome não define sozinho a política. O repositório persistente e a versão em memória precisam concordar sobre duplicidade, erros e efeitos observáveis. Contratos menores ajudam a usar uma implementação de teste focada na regra que está sendo verificada.",
      ],
      references: [
        { title: "Supertraits na Rust Reference", href: "https://doc.rust-lang.org/reference/items/traits.html#supertraits" },
        { title: "Derive de Serialize e Deserialize no Serde", href: "https://serde.rs/derive.html" },
      ],
    },
  ],
} satisfies LessonContent
