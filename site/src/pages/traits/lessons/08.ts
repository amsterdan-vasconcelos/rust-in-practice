import type { LessonContent } from "../model"

export default {
  description: "Um importador precisa ler clientes de um lugar e gravá-los em outro. As duas pontas podem oferecer contratos diferentes.",
  glossary: ["trait", "generics", "result", "serde", "ownership", "question_mark"],
  sections: [
    {
      id: "responsabilidades-do-contrato",
      title: "A migração precisa de leitura e escrita",
      terms: ["Coesão", "Cláusula where"],
      blocks: [
        "Imagine que você precisa levar os clientes de um arquivo exportado para o repositório de um CRM. A migração tem dois passos. Ela lê os clientes da origem e tenta inserir cada um no destino. Mesmo que o CRM também envie e-mails, o importador consegue fazer seu trabalho com leitura e escrita.",
        "Vamos chamar a leitura de `CustomerReader` e a escrita de `CustomerWriter`. Se a assinatura usasse o mesmo `T` para os dois argumentos, a origem e o destino teriam de ter o mesmo tipo. Com `S` e `D`, podemos usar `Export` de um lado e `MemoryStore` do outro.",
        "Na assinatura, `&S` empresta a origem para leitura. Já `&mut D` empresta o destino com acesso exclusivo para alterá-lo. O `where` coloca em linhas separadas a capacidade exigida de cada tipo. Procure essas duas linhas antes de acompanhar o `for`.",
        {
          kind: "excerpt",
          code: `fn migrate<S, D>(source: &S, destination: &mut D) -> Result<(), StoreError>
where
    S: CustomerReader,
    D: CustomerWriter,
{
    for customer in source.customers() {
        destination.insert(customer)?;
    }
    Ok(())
}`,
        },
        "No laço, `source` entrega os clientes e `destination` recebe cada um deles. Agora veja como a exportação e o repositório em memória cumprem esses contratos.",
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
        "Na primeira migração, `customers()` devolve os clientes exportados e o laço passa cada um a `insert()`. O relatório imprime `Lia` depois de ler o destino. Na segunda migração, o mesmo ID já ocupa uma posição no mapa. `insert()` devolve `Err(Duplicate)`, e o `?` faz esse erro sair da função.",
        "Imagine agora um lote com três clientes e uma duplicata no segundo. A primeira inserção já teria acontecido quando o laço parasse. Se a regra exigir que o lote entre inteiro, a fronteira de gravação precisa representar essa garantia. Um repositório remoto também pode precisar devolver erros de leitura, entregar páginas ou oferecer chamadas assíncronas.",
      ],
      references: [{ title: "Thinking in Traits — contratos menores", href: "https://corrode.dev/blog/thinking-in-traits/" }],
    },
    {
      id: "coerencia-e-semantica",
      title: "Compor capacidades sem perder a semântica",
      terms: ["Supertrait", "Serialize", "Deserialize"],
      blocks: [
        "Como fica o contrato de quem usa o repositório para várias operações? No programa, `CustomerRepository` reúne leitura e escrita. Os dois nomes depois de `:` são supertraits. Quem implementa o repositório tem de oferecer as duas capacidades.",
        "O bloco `impl<T: CustomerReader + CustomerWriter> CustomerRepository for T` completa a ligação. Ele aplica `CustomerRepository` aos tipos que cumprem as duas condições. A migração continua pedindo cada parte separadamente, porque ela usa um leitor e um escritor em valores diferentes.",
        "Separe as operações quando os usos pedirem. Se um relatório busca clientes por ID e também lista clientes ativos, os dois métodos podem caber em `CustomerReader`. Em um handler de Axum, por exemplo, o tipo de entrada pode precisar de `Deserialize` para ler JSON e o de saída de `Serialize` para produzir a resposta.",
        "Volte à segunda migração. Se trocarmos o mapa por um banco, quem chama precisa poder esperar o mesmo tratamento da duplicata. No nosso contrato, `insert` cria e devolve erro se o ID já existe. Um método chamado `save` precisaria dizer se atualiza o registro, se pode inserir ou se usa outra política.",
        "Uma versão em memória pode ser pequena porque fornece só o que a função pede. Ela ainda tem de cumprir as mesmas regras de erros e efeitos observáveis. Assim, o teste da migração consegue verificar a mesma decisão que seria tomada com o banco.",
      ],
      references: [
        { title: "Supertraits na Rust Reference", href: "https://doc.rust-lang.org/reference/items/traits.html#supertraits" },
        { title: "Derive de Serialize e Deserialize no Serde", href: "https://serde.rs/derive.html" },
      ],
    },
  ],
} satisfies LessonContent
