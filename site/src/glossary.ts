type GlossaryEntry = {
  label: string;
  aliases: readonly string[];
  description: string;
  example?: string;
};

export const glossary = {
  arc: {
    label: "Arc<T>",
    aliases: ["Arc"],
    description:
      "Arc é um ponteiro com contagem atômica de referências. Cada clone ganha um acesso à mesma instância, que é liberada quando o último Arc sai de escopo. Nesta API, o Axum usa Arc<TaskServices> para compartilhar o grupo de serviços entre requisições.",
    example:
      "let services = Arc::new(TaskServices::new(database));\nlet same_services = Arc::clone(&services);",
  },
  as_ref: {
    label: "Referências e empréstimos",
    aliases: ["borrow", "borrowing", "empréstimo", "empréstimos", "&self", "&mut self"],
    description:
      "Uma referência permite acessar um valor durante um empréstimo. Use &T para ler ou &mut T para obter acesso mutável exclusivo. Nesta API, save recebe &Task porque precisa ler a tarefa para persistir seus dados.",
    example: "repository.save(&task).await?;",
  },
  async: {
    label: "async e .await",
    aliases: ["async", "await", ".await"],
    description:
      "Uma função async retorna um Future, que representa trabalho a ser concluído. Ao usar .await, a tarefa pode ceder o controle enquanto aguarda o resultado. O runtime Tokio coordena esse trabalho.",
    example: "let database = open_database(\":memory:\").await?;",
  },
  cargo: {
    label: "Cargo e Cargo.toml",
    aliases: ["Cargo", "cargo", "Cargo.toml"],
    description:
      "Cargo é a ferramenta que compila, executa e testa projetos Rust. O arquivo Cargo.toml declara o pacote e as dependências. Cada aula acrescenta dependências quando elas passam a ser usadas.",
    example: "cargo run\ncargo test",
  },
  cfg_test: {
    label: "#[cfg(test)]",
    aliases: ["#[cfg(test)]"],
    description:
      "Esse atributo inclui o item quando o Rust compila o alvo de testes. Use-o para manter testes e fakes perto da implementação e fora do binário executado normalmente.",
    example: "#[cfg(test)]\nmod tests;",
  },
  clone: {
    label: "Clone",
    aliases: ["Clone", "clone", ".clone()"],
    description:
      "Clone cria outro valor a partir de um valor existente. O efeito depende do tipo. Clonar uma Task duplica seus campos. Clonar um Arc ou um toasty::Db cria outro acesso aos mesmos serviços ou ao mesmo banco.",
    example: "let handle = database.clone();",
  },
  crate: {
    label: "Crate",
    aliases: ["crate", "crates"],
    description:
      "Uma crate é uma unidade que o compilador Rust compila. Nesta API a crate é um executável e começa em src/main.rs. Em um caminho Rust, crate:: começa na raiz da crate atual.",
    example: "use crate::features::task::domain::task::Task;",
  },
  default: {
    label: "Default",
    aliases: ["Default::default()", "Default"],
    description:
      "A trait Default fornece um valor padrão. Dentro de um literal de struct, ..Default::default() preenche os campos omitidos usando os valores padrão de uma nova instância.",
    example:
      "let repository = InMemoryTaskRepository {\n    fail_on_save: true,\n    ..Default::default()\n};",
  },
  dto: {
    label: "DTO",
    aliases: ["DTO", "DTOs"],
    description:
      "Um DTO descreve os dados que atravessam uma fronteira da aplicação. CreateTaskRequest representa o que chega no JSON e TaskResponse representa o que sai. A entidade Task carrega os dados e as regras do domínio.",
  },
  from_into: {
    label: "From e Into",
    aliases: ["From", "Into", "into", ".into()"],
    description:
      "From descreve como construir um tipo a partir de outro. Ao implementar From<Task> for TaskResponse, o Rust também disponibiliza a conversão equivalente via Into. O tipo esperado indica o destino de task.into().",
    example: "let response: TaskResponse = task.into();",
  },
  generics: {
    label: "Genéricos",
    aliases: ["genéricos", "CreateTask<R>"],
    description:
      "Um parâmetro de tipo, como R, permite usar a mesma implementação com tipos diferentes. A restrição R: TaskRepository garante que qualquer R fornecido tenha as operações que o caso de uso chama.",
    example: "impl<R: TaskRepository> CreateTask<R> {\n    // R pode ser o fake ou o adaptador do Turso.\n}",
  },
  json: {
    label: "Json<T>",
    aliases: ["Json"],
    description:
      "Json é um extrator do Axum que lê o corpo da requisição e desserializa o JSON para um tipo Rust. Por consumir o corpo, precisa aparecer depois dos extratores que leem outras partes da requisição.",
    example: "Json(request): Json<CreateTaskRequest>",
  },
  json_format: {
    label: "JSON",
    aliases: ["JSON"],
    description:
      "JSON é um formato textual usado para enviar dados pelo HTTP. O objeto abaixo representa o corpo de uma requisição para criar uma tarefa. O extrator Json do Axum converte esse texto no DTO definido em Rust.",
    example: '{ "name": "Estudar Rust", "description": null }',
  },
  map_err: {
    label: "map_err",
    aliases: ["map_err"],
    description:
      "map_err transforma somente o valor da variante Err e mantém Ok como estava. Na inicialização, usamos essa função para acrescentar contexto ao erro e devolver uma String.",
    example: '.map_err(|error| format!("falha ao abrir o banco: {error}"))?',
  },
  mutex: {
    label: "Mutex<T>",
    aliases: ["Mutex"],
    description:
      "Um Mutex permite que apenas uma tarefa por vez acesse o valor protegido. O fake de repositório usa Mutex<Vec<Task>> para modificar o vetor mesmo recebendo &self. O guard devolvido por lock libera o acesso ao sair de escopo.",
    example: "let mut tasks = self.tasks.lock().unwrap();\ntasks.push(task.clone());",
  },
  option: {
    label: "Option<T>",
    aliases: ["Option", "Some", "None"],
    description:
      "Option expressa um valor que pode estar presente ou ausente. Some(texto) contém um texto, inclusive se ele estiver vazio. None representa a ausência de descrição nesta API.",
    example: 'let empty_description = Some(String::new());\nlet absent_description: Option<String> = None;',
  },
  ownership: {
    label: "Ownership",
    aliases: ["ownership", "posse"],
    description:
      "Cada valor possui um dono, responsável por liberar sua memória quando sai de escopo. A passagem de um valor que não é Copy pode mover a posse. Use uma referência para emprestar o valor quando você ainda precisar dele depois da chamada.",
    example: "let task = Task::new(id, name, description)?;\nrepository.save(&task).await?;",
  },
  result: {
    label: "Result<T, E>",
    aliases: ["Result"],
    description:
      "Result separa sucesso e falha. Ok armazena o resultado. Err armazena o erro, que nesta API costuma ser uma String. O operador ? obtém o valor de Ok ou retorna o erro para quem chamou.",
    example: "let task = Task::new(id, name, description)?;",
  },
  shadowing: {
    label: "Shadowing",
    aliases: ["shadowing"],
    description:
      "Shadowing acontece quando outro let declara uma variável com o mesmo nome. A nova declaração pode ter outro tipo. Depois de value.trim(), por exemplo, o nome value passa a se referir a um &str.",
    example: "let value = String::from(\"  Estudar  \");\nlet value = value.trim();",
  },
  state: {
    label: "State<T>",
    aliases: ["State", "with_state"],
    description:
      "State é um extrator do Axum que disponibiliza aos handlers o estado configurado no router. Nesta API, o estado é um Arc<TaskServices>. A montagem chama with_state para entregar esse estado ao router.",
    example: "State(services): State<Arc<TaskServices>>",
  },
  strings: {
    label: "String e &str",
    aliases: ["String", "&str", "to_owned"],
    description:
      "String é texto que possui seu próprio armazenamento. &str é uma visão emprestada de um trecho de texto. trim retorna &str; to_owned cria uma String para guardar o resultado depois que o empréstimo terminar.",
    example: 'let name = "  Estudar  ".trim().to_owned();',
  },
  trait: {
    label: "Trait",
    aliases: ["trait", "traits", "TaskRepository"],
    description:
      "Uma trait descreve operações que um tipo deve oferecer. TaskRepository permite que o mesmo caso de uso chame save com um repositório em memória nos testes ou com o adaptador do Turso.",
    example: "pub trait TaskRepository {\n    async fn save(&self, task: &Task) -> Result<(), String>;\n}",
  },
} satisfies Record<string, GlossaryEntry>;

export type GlossaryTerm = keyof typeof glossary;
export type { GlossaryEntry };
