import type { ReviewQuestion } from "../../../components/lesson/LessonReview"
import type { LessonId } from "./course"

export const reviews = {
  "setup": [
    {
      prompt: "Quais ferramentas o curso pede que você instale com o mise?",
      options: ["Rust e xh", "Rust e um servidor SQLite separado", "Cargo e Node.js"],
      correct: 0,
      explanation: "Rust inclui rustc e Cargo. O xh é o cliente HTTP usado nos exercícios.",
    },
    {
      prompt: "O que a opção -g faz em mise use -g rust@stable?",
      options: ["Seleciona uma versão do Rust só para o terminal atual", "Registra o Rust como padrão para o seu usuário", "Cria um Cargo.toml na pasta atual"],
      correct: 1,
      explanation: "A configuração global do mise deixa a ferramenta disponível antes mesmo de criar a pasta do projeto.",
    },
    {
      prompt: "Qual comando confirma que o cliente HTTP do curso está disponível no terminal?",
      options: ["cargo --version", "mise --version", "xh --version"],
      correct: 2,
      explanation: "Esse comando pede a versão ao próprio xh. Os outros dois consultam o Cargo e o mise.",
    },
  ],
  "00-project": [
    {
      prompt: "Você já entrou na pasta lists-and-tasks. Qual comando inicializa a crate nessa pasta sem criar um repositório Git?",
      options: ["cargo new lists-and-tasks --bin", "cargo init --bin --vcs none", "cargo run --bin lists-and-tasks"],
      correct: 1,
      explanation: "cargo init trabalha na pasta atual, --bin cria um executável e --vcs none dispensa a inicialização do Git.",
    },
    {
      prompt: "Qual arquivo declara o nome, a versão e a edição do pacote?",
      options: ["src/main.rs", "Cargo.lock", "Cargo.toml"],
      correct: 2,
      explanation: "Cargo.toml é o manifesto. Cargo.lock registra as versões resolvidas, e src/main.rs contém o ponto de entrada.",
    },
    {
      prompt: "O que você deve ver no terminal ao rodar cargo run no projeto recém-criado?",
      options: ["Hello, world!", "API disponível em http://127.0.0.1:3000", "Um JSON com a coleção vazia"],
      correct: 0,
      explanation: "O programa inicial roda a função main gerada pelo Cargo. Nesta etapa ela só usa println! para imprimir a mensagem.",
    },
  ],
  "01-list-domain": [
    {
      prompt: "O que ListName::try_from faz com o texto \"  Estudos  \"?",
      options: ["Cria o nome \"Estudos\" depois de retirar os espaços das pontas", "Preserva os espaços, como fazemos com a descrição da tarefa", "Rejeita o nome por conter espaços nas pontas"],
      correct: 0,
      explanation: "A conversão usa trim e valida o comprimento do nome resultante.",
    },
    {
      prompt: "Qual implementação permite escrever texto.parse::<ListId>()?",
      options: ["Display", "FromStr", "From<String>"],
      correct: 1,
      explanation: "parse usa FromStr. A implementação de ListId valida o texto como UUID e devolve um Result.",
    },
    {
      prompt: "Por que usar ListName como newtype em vez de um alias de String?",
      options: ["Para escolher a tabela do banco de acordo com o nome", "Para permitir a criação do nome diretamente pelo campo interno", "Para ter um tipo distinto cujo campo privado protege a validação"],
      correct: 2,
      explanation: "Um alias mantém o tipo String. O newtype cria um tipo distinto, e o campo privado faz o código de fora usar as formas de criação oferecidas pelo módulo.",
    },
  ],
  "02-list-application": [
    {
      prompt: "O que ListLists devolve quando o repositório consulta com sucesso uma coleção vazia?",
      options: ["Um erro de paginação", "Uma página vazia", "Um erro NotFound"],
      correct: 1,
      explanation: "O caso de uso empacota a coleção em Page, inclusive quando ela não contém registros.",
    },
    {
      prompt: "Com limit = 2, chegam três registros do repositório. O que Page::from_fetched devolve?",
      options: ["Três itens e has_more = false", "Três itens e has_more = true", "Dois itens e has_more = true"],
      correct: 2,
      explanation: "O registro extra sinaliza que há outra página. Só os dois itens pedidos ficam na resposta.",
    },
    {
      prompt: "Por que os testes dos casos de uso recebem um repositório em memória?",
      options: ["Para testar os resultados da aplicação com dados e falhas controlados", "Para confirmar que o SQLite usa o índice correto", "Para testar os status HTTP sem montar os casos de uso"],
      correct: 0,
      explanation: "O repositório em memória implementa o mesmo contrato e permite testar a lógica da aplicação sem abrir o banco.",
    },
  ],
  "03-list-sqlite": [
    {
      prompt: "Em que ordem open_database aplica os scripts nesta etapa?",
      options: ["Índice das listas, depois tabela de listas", "Tabela de tarefas, depois tabela de listas", "Tabela de listas, depois índice das listas"],
      correct: 2,
      explanation: "O índice depende da tabela. A função executa os scripts na ordem declarada nos include_str!.",
    },
    {
      prompt: "O que permite excluir as tarefas ao apagar a lista?",
      options: ["A chave estrangeira com ON DELETE CASCADE, habilitada em cada conexão do pool", "O pool encontra as tarefas pelo ID da lista", "O DELETE retorna o nome da lista ao repositório"],
      correct: 0,
      explanation: "O SQLx aplica foreign_keys(true) a cada conexão. A tabela de tarefas usa ON DELETE CASCADE para que o SQLite exclua as tarefas vinculadas quando a lista for removida.",
    },
    {
      prompt: "O que o teste com EXPLAIN QUERY PLAN verifica?",
      options: ["Se o corpo JSON inclui name e id", "Se a consulta usa o índice composto e evita uma etapa extra de ordenação", "Se a consulta devolve a mesma quantidade de listas em todas as páginas"],
      correct: 1,
      explanation: "O índice organiza as entradas por nome e ID. O teste procura seu nome no plano e verifica se há uma etapa separada de ordenação.",
    },
  ],
  "04-list-services": [
    {
      prompt: "O que ListServices::new recebe para montar os casos de uso?",
      options: ["Uma requisição HTTP completa", "Um pool SQLx para montar o repositório SQLite", "Um vetor com todas as listas armazenadas"],
      correct: 1,
      explanation: "O construtor recebe o SqlitePool, cria o adaptador e entrega handles do repositório aos casos de uso.",
    },
    {
      prompt: "O que acontece quando o repositório SQLite é clonado para outro caso de uso?",
      options: ["A tabela é duplicada em memória", "O novo serviço precisa aplicar todas as migrações de novo", "Os dois serviços continuam usando a mesma base"],
      correct: 2,
      explanation: "O clone compartilha o handle subjacente do banco e seu pool de conexões.",
    },
    {
      prompt: "O que o teste creates_and_persists_a_list_through_services confere?",
      options: ["Que a lista criada pelo serviço foi gravada no banco", "Que um POST retorna 201 e Content-Type JSON", "Que o router pode abrir uma porta TCP"],
      correct: 0,
      explanation: "O teste cria a lista pelo serviço e consulta o SQLite para conferir o valor persistido.",
    },
  ],
  "05-list-http": [
    {
      prompt: "Quando o corpo chega com JSON malformado, até onde a requisição avança?",
      options: ["Passa pela validação do nome e falha no banco", "Chega ao caso de uso, que decide o status", "É rejeitada ao desserializar o corpo, antes de IntoCommand e do handler"],
      correct: 2,
      explanation: "ApiJson começa com Json<T>. Se a desserialização falhar, o primeiro operador ? propaga a rejeição.",
    },
    {
      prompt: "A rota /lists existe, mas recebeu PATCH. O que os testes esperam?",
      options: ["Status 405, erro em JSON e cabeçalho Allow com GET e POST", "Status 404, porque qualquer método inválido torna a URL inexistente", "Status 400, porque o método é validado pelo DTO do corpo"],
      correct: 0,
      explanation: "O router distingue uma URL inexistente de um método indisponível em uma rota existente. Allow anuncia os métodos aceitos.",
    },
    {
      prompt: "No xh, qual argumento envia limit como parâmetro na URL?",
      options: ["limit=2", "limit==2", "limit:=2"],
      correct: 1,
      explanation: "O xh usa == para a query string. Um = coloca um campo de texto no JSON, e := envia um valor JSON tipado.",
    },
  ],
  "06-task-domain": [
    {
      prompt: "Por que Task guarda TaskId e ListId?",
      options: ["Um identifica a tarefa e o outro identifica a lista à qual ela pertence", "Os dois identificam a mesma tarefa em formatos diferentes", "ListId substitui TaskId quando a tarefa tem uma descrição"],
      correct: 0,
      explanation: "Cada tarefa tem sua própria identidade e mantém uma referência tipada à lista.",
    },
    {
      prompt: "Como o domínio representa uma descrição vazia e uma descrição ausente?",
      options: ["As duas viram None", "O texto vazio pode estar em Some e a ausência é None", "As duas geram TaskDescriptionError"],
      correct: 1,
      explanation: "A descrição pode ser um texto vazio. Option distingue um texto presente de um campo ausente.",
    },
    {
      prompt: "Qual alteração TaskName::try_from faz antes de validar o limite?",
      options: ["Remove todos os espaços do nome", "Converte o nome em letras minúsculas", "Remove só os espaços das pontas"],
      correct: 2,
      explanation: "A conversão usa trim e preserva os espaços entre as palavras.",
    },
  ],
  "07-task-application": [
    {
      prompt: "O que CreateTask faz se o repositório devolver SaveTaskOutcome::ListNotFound?",
      options: ["Gera um novo ID de lista e tenta gravar de novo", "Devolve o erro de negócio ListNotFound", "Devolve Ok com a tarefa que tentou salvar"],
      correct: 1,
      explanation: "O resultado informa que a lista pai está ausente. O caso de uso devolve um erro de negócio específico.",
    },
    {
      prompt: "Como ListTasks trata uma lista existente sem tarefas?",
      options: ["Devolve uma página vazia com sucesso", "Devolve o erro ListNotFound", "Retorna uma tarefa vazia para marcar a página"],
      correct: 0,
      explanation: "Uma coleção vazia confirma que a lista existe. A ausência da lista é representada por None no contrato.",
    },
    {
      prompt: "Quais valores UpdateTask deve preservar ao atualizar nome e descrição?",
      options: ["O nome anterior e o ID da lista", "A descrição anterior e o ID da tarefa", "O ID da tarefa e o vínculo com a lista"],
      correct: 2,
      explanation: "A atualização só troca os campos mutáveis. O teste confere as duas identidades após a escrita.",
    },
  ],
  "08-task-sqlite": [
    {
      prompt: "Por que a consulta usa LEFT JOIN partindo da lista?",
      options: ["Para ordenar tarefas sempre pelo ID da lista", "Para criar a lista automaticamente se ela não existir", "Para distinguir lista ausente de lista existente com página vazia"],
      correct: 2,
      explanation: "Uma lista existente pode aparecer com colunas de tarefa nulas. Se a lista não existe, a consulta não encontra a linha da lista.",
    },
    {
      prompt: "O que ON DELETE CASCADE faz quando uma lista é removida com as chaves estrangeiras ativadas?",
      options: ["Remove as tarefas vinculadas àquela lista", "Move as tarefas para uma lista vazia", "Impede a remoção sempre que houver tarefas vinculadas"],
      correct: 0,
      explanation: "A chave estrangeira de tasks.list_id manda o banco apagar as linhas dependentes junto da lista.",
    },
    {
      prompt: "Por que o teste de rollback insere uma linha que viola uma regra do domínio?",
      options: ["Para simular dois cliques de exclusão na mesma tarefa", "Para conferir que uma falha ao reconstruir a tarefa impede a confirmação da atualização", "Para confirmar que o HTTP consegue corrigir a descrição armazenada"],
      correct: 1,
      explanation: "O repositório reconstrói a tarefa retornada antes de confirmar a transação. Se a conversão falhar, o dado anterior é preservado.",
    },
  ],
  "09-task-services": [
    {
      prompt: "O que o teste de TaskServices faz depois de criar uma tarefa?",
      options: ["Chama o serviço de listagem para encontrar a tarefa no mesmo banco", "Envia um GET para testar o router HTTP", "Abre uma base nova para procurar a tarefa"],
      correct: 0,
      explanation: "Criar e listar pela mesma montagem comprova que os casos de uso compartilham o banco entregue aos serviços.",
    },
    {
      prompt: "Onde TaskServices::new monta o adaptador concreto de tarefas?",
      options: ["No código que serializa TaskResponse", "Na implementação de AppState do roteador HTTP", "No construtor dos serviços, a partir do SqlitePool"],
      correct: 2,
      explanation: "O construtor cria SqliteTaskRepository e o repassa aos quatro casos de uso.",
    },
    {
      prompt: "Por que o cenário de teste salva uma lista antes de criar a tarefa?",
      options: ["Para determinar o limite padrão da listagem", "Para fornecer uma lista existente à qual a tarefa será vinculada", "Para que o nome da tarefa possa ser herdado da lista"],
      correct: 1,
      explanation: "O repositório de tarefas exige que a lista referenciada já exista.",
    },
  ],
  "10-task-http": [
    {
      prompt: "Qual rota consulta uma página de tarefas de uma lista específica?",
      options: ["GET /tasks/{id}", "GET /lists/{id}/tasks", "GET /lists?task_id={id}"],
      correct: 1,
      explanation: "O segmento {id} é o ID da lista. Os parâmetros limit e offset controlam a página de tarefas.",
    },
    {
      prompt: "O que acontece com a descrição anterior se o PUT omitir o campo description?",
      options: ["A descrição é removida", "O corpo recebe status 422", "A descrição anterior é preservada"],
      correct: 0,
      explanation: "O DTO transforma a omissão em None. O PUT substitui os dados mutáveis da tarefa.",
    },
    {
      prompt: "Depois de excluir uma lista, o que o teste de cascata espera ao tentar excluir uma tarefa que pertencia a ela?",
      options: ["204, porque a tarefa ainda existe", "400, porque o ID deixou de ser um UUID válido", "404, porque a tarefa foi removida junto com a lista"],
      correct: 2,
      explanation: "O ID ainda tem formato válido. A busca para exclusão já não encontra a tarefa após a cascata.",
    },
  ],
  "11-quality": [
    {
      prompt: "O que cargo fmt --check faz nesta última aula?",
      options: ["Reescreve a formatação de todos os arquivos", "Confere a formatação sem editar os arquivos", "Roda os casos de teste que tratam formatação"],
      correct: 1,
      explanation: "--check informa diferenças. cargo fmt é o comando que aplica a formatação.",
    },
    {
      prompt: "O que --all-targets acrescenta à execução do Clippy?",
      options: ["Inclui os alvos do projeto, como o binário e os testes", "Executa todos os testes do banco antes de analisar", "Confere todas as versões do Rust instaladas"],
      correct: 0,
      explanation: "A opção amplia a análise aos alvos do pacote. A execução dos testes fica a cargo de cargo test.",
    },
    {
      prompt: "Qual é o efeito de -D warnings no comando do Clippy?",
      options: ["Esconder os avisos e mostrar só os erros de compilação", "Registrar os avisos sem afetar o resultado do comando", "Tratar os avisos como erros e fazer a checagem falhar"],
      correct: 2,
      explanation: "Com -D warnings, uma checagem bem-sucedida exige que a análise termine sem avisos.",
    },
  ],
} satisfies Record<LessonId, readonly ReviewQuestion[]>
