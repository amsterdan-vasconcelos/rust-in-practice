import type { ReviewQuestion } from "../../../components/lesson/LessonReview"
import type { LessonId } from "./course"

export const reviews = {
  "setup": [
    {
      prompt: "Quais ferramentas você instala com mise para acompanhar a API de tarefas?",
      options: ["Rust e xh", "Rust e um servidor de banco separado", "Axum e SQLite como ferramentas de terminal"],
      correct: 0,
      explanation: "O Cargo vem com Rust e prepara as bibliotecas do projeto. O xh envia as requisições HTTP dos exercícios.",
    },
    {
      prompt: "O que -g faz em mise use -g rust@stable?",
      options: ["Instala Rust só na pasta atual", "Registra o Rust estável como padrão para seu usuário", "Ativa a toolchain apenas até fechar o terminal"],
      correct: 1,
      explanation: "A escolha fica na configuração global do mise para o seu usuário.",
    },
    {
      prompt: "Qual comando verifica o cliente HTTP que você acabou de instalar?",
      options: ["mise --version", "rustc --version", "xh --version"],
      correct: 2,
      explanation: "xh --version consulta a própria ferramenta que vai enviar requisições à API.",
    },
  ],
  "00-project": [
    {
      prompt: "Você já criou a pasta tasks-api e entrou nela. Qual comando a transforma em uma crate executável sem inicializar o Git?",
      options: ["cargo new tasks-api --bin", "cargo init --bin --vcs none", "cargo build --bin tasks-api"],
      correct: 1,
      explanation: "cargo init trabalha na pasta atual. --bin cria src/main.rs e --vcs none pula a criação do repositório Git.",
    },
    {
      prompt: "Qual arquivo contém o nome, a versão e a edição do pacote?",
      options: ["src/main.rs", "Cargo.lock", "Cargo.toml"],
      correct: 2,
      explanation: "Cargo.toml é o manifesto. Cargo.lock registra as versões resolvidas das dependências.",
    },
    {
      prompt: "O que cargo run faz com o código inicial da aula?",
      options: ["Compila o binário e executa main para imprimir Hello, world!", "Compila o binário e deixa a execução para um segundo comando", "Executa os testes e imprime o resultado de cada um"],
      correct: 0,
      explanation: "cargo run compila o programa quando necessário e em seguida o executa.",
    },
  ],
  "01-domain": [
    {
      prompt: "O que a validação faz com um nome que tem espaços nas pontas e dois espaços entre palavras?",
      options: ["Remove os espaços das pontas e conserva os dois internos", "Reduz todos os grupos de espaços a um só", "Preserva todos os espaços, inclusive os das pontas"],
      correct: 0,
      explanation: "A validação usa trim, que retira espaços das pontas e preserva os espaços entre palavras.",
    },
    {
      prompt: "Qual representação mantém a diferença entre descrição vazia e descrição ausente?",
      options: ["As duas descrições são None", "A descrição vazia é Some com texto vazio. A ausente é None", "A descrição vazia é rejeitada e a ausente vira uma String vazia"],
      correct: 1,
      explanation: "Option<String> permite distinguir um texto presente de um campo ausente.",
    },
    {
      prompt: "Por que a validação usa chars().count() para medir o tamanho?",
      options: ["Para medir quantas palavras o usuário escreveu", "Para que o limite use o tamanho em bytes do texto", "Para contar caracteres mesmo quando alguns deles ocupam mais de um byte"],
      correct: 2,
      explanation: "Um caractere como á ocupa mais de um byte em UTF-8. O limite desta API conta os valores percorridos por chars().",
    },
  ],
  "02-repository-contract": [
    {
      prompt: "O que TaskRepository define nesta aula?",
      options: ["A instrução SQL que o banco precisa executar", "O que a aplicação pode pedir ao repositório ao salvar uma tarefa", "O corpo JSON que a rota de criação devolve"],
      correct: 1,
      explanation: "A trait declara a assinatura de save. Uma implementação concreta é que decide como gravar a tarefa.",
    },
    {
      prompt: "Por que save recebe &Task?",
      options: ["Para que o repositório possa substituir os campos da tarefa", "Para criar uma cópia automática da tarefa ao receber a referência", "Para ler a tarefa por empréstimo, deixando a posse com o chamador"],
      correct: 2,
      explanation: "A referência compartilhada permite consultar os campos de Task sem mover o valor.",
    },
    {
      prompt: "O que Result<(), String> diz sobre o retorno de save?",
      options: ["O sucesso não carrega um valor e a falha carrega uma mensagem", "O sucesso precisa devolver uma tarefa completa em texto", "O retorno é uma String tanto no sucesso quanto na falha"],
      correct: 0,
      explanation: "Ok(()) sinaliza que a gravação terminou. Err contém a mensagem da falha.",
    },
  ],
  "03-create-usecase": [
    {
      prompt: "Onde é escolhido o UUID da tarefa criada?",
      options: ["No banco, quando a linha é inserida", "No construtor do repositório em memória", "No caso de uso CreateTask"],
      correct: 2,
      explanation: "CreateTask gera o UUID e entrega o ID ao construtor de Task antes de pedir a gravação.",
    },
    {
      prompt: "O que acontece quando Task::new rejeita o nome da tarefa?",
      options: ["O caso de uso devolve o erro antes de chamar save", "O repositório tenta salvar e devolve o erro do banco", "O caso de uso grava a tarefa com o nome original"],
      correct: 0,
      explanation: "O operador ? propaga o erro de validação. A linha que chama save só é alcançada depois de criar uma Task válida.",
    },
    {
      prompt: "Por que os testes montam CreateTask com um repositório em memória?",
      options: ["Para testar a consulta SQL sem precisar de uma tabela", "Para verificar a validação e a gravação com um repositório controlável", "Para conferir o status HTTP que a rota vai devolver"],
      correct: 1,
      explanation: "O teste pode inspecionar os valores gravados e simular falhas usando a mesma trait que o repositório real vai implementar.",
    },
  ],
  "04-sqlite": [
    {
      prompt: "O que include_str! faz com schema.sql?",
      options: ["Roda o SQL durante a compilação", "Incorpora o texto do arquivo no programa durante a compilação", "Baixa o esquema do banco durante a primeira gravação"],
      correct: 1,
      explanation: "A macro fornece o texto. A abertura do banco executa esse texto como SQL ao iniciar.",
    },
    {
      prompt: "Por que os testes de persistência usam :memory:?",
      options: ["Para gravar no mesmo arquivo usado pelo servidor e depois restaurá-lo", "Para usar um vetor de tarefas no lugar do banco", "Para usar SQLite real em um banco isolado do arquivo da aplicação"],
      correct: 2,
      explanation: "O banco em memória permite conferir as operações reais de persistência em cada teste.",
    },
    {
      prompt: "Qual é a função de SqliteTaskRepository nesta etapa?",
      options: ["Implementar TaskRepository e encaminhar a gravação ao código que usa o banco", "Gerar um UUID e validar o nome antes do caso de uso", "Converter a entidade em uma resposta HTTP"],
      correct: 0,
      explanation: "O adaptador conecta o contrato de persistência à implementação SQLite. A validação e a geração do ID já acontecem antes de save.",
    },
  ],
  "05-services": [
    {
      prompt: "Por que TaskServices::new pode ser síncrono?",
      options: ["Porque recebe um SqlitePool já aberto e só monta o repositório e o caso de uso", "Porque a gravação no SQLite acontece sem operações assíncronas", "Porque a abertura do banco está escondida dentro de CreateTask::new"],
      correct: 0,
      explanation: "A conexão já foi aberta antes da chamada. Montar os objetos apenas reúne as dependências.",
    },
    {
      prompt: "Que dependência é entregue a CreateTask na montagem real?",
      options: ["O handler que recebe o JSON", "SqliteTaskRepository", "A função que cria a tabela"],
      correct: 1,
      explanation: "CreateTask recebe um tipo que implementa TaskRepository. Nesta montagem, o tipo concreto usa SQLite.",
    },
    {
      prompt: "O que o teste dos serviços verifica após criar uma tarefa?",
      options: ["Que o Axum retornou 201 com o ID gerado", "Que o banco em disco foi fechado", "Que o nome validado e a descrição foram persistidos no banco"],
      correct: 2,
      explanation: "O teste chama o serviço, depois consulta a linha diretamente pelo ID para verificar o que foi gravado.",
    },
  ],
  "06-http-create": [
    {
      prompt: "O que o parâmetro Json(request) do handler representa?",
      options: ["Os dados do corpo HTTP desserializados no tipo da requisição", "A resposta JSON que o handler sempre devolve", "Os serviços compartilhados com as rotas"],
      correct: 0,
      explanation: "Axum usa o extrator Json para construir o DTO antes de chamar o handler. State é o extrator que fornece os serviços.",
    },
    {
      prompt: "Que resposta o POST /tasks devolve se a criação der certo?",
      options: ["200 com uma lista das tarefas gravadas", "201 com os campos da tarefa criada", "204 com o corpo vazio"],
      correct: 1,
      explanation: "O handler devolve a tupla com StatusCode::CREATED e Json do DTO de resposta.",
    },
    {
      prompt: "O que --print=hb pede ao xh no exercício de criação?",
      options: ["Mostre apenas o corpo enviado ao servidor", "Mostre somente a URL da requisição", "Mostre a linha de status, os cabeçalhos e o corpo da resposta"],
      correct: 2,
      explanation: "As letras h e b selecionam os cabeçalhos da resposta, incluindo a linha de status, e o corpo.",
    },
  ],
  "07-list": [
    {
      prompt: "Como o repositório ordena tarefas quando duas delas têm o mesmo nome?",
      options: ["Pela data em que a listagem foi pedida", "Pela descrição, em ordem alfabética", "Pelo ID, em ordem crescente"],
      correct: 2,
      explanation: "A consulta ordena primeiro pelo nome. O ID é a segunda chave e desempata nomes iguais.",
    },
    {
      prompt: "Qual é a resposta de GET /tasks quando o banco está vazio?",
      options: ["200 com um array JSON vazio", "204 com o corpo vazio", "404 com uma mensagem"],
      correct: 0,
      explanation: "Uma consulta bem-sucedida sem registros devolve um vetor vazio, serializado como [] no JSON.",
    },
    {
      prompt: "O que map(TaskRow::into_task) faz no código de listagem?",
      options: ["Acrescenta o nome como segundo critério de ordenação", "Converte cada linha do banco em uma tarefa do domínio", "Agrupa tarefas que têm o mesmo ID"],
      correct: 1,
      explanation: "into_iter percorre as linhas retornadas. map aplica a conversão a cada uma antes de collect montar o resultado.",
    },
  ],
  "08-update": [
    {
      prompt: "De onde o handler obtém o identificador em PUT /tasks/{id}?",
      options: ["Do campo id no JSON", "Do segmento da URL extraído por Path<String>", "Do UUID de uma tarefa nova"],
      correct: 1,
      explanation: "O caminho identifica a tarefa existente. O corpo fornece o novo nome e a descrição.",
    },
    {
      prompt: "Como o repositório distingue Updated de NotFound?",
      options: ["O UPDATE devolve o novo nome quando encontra o registro", "O bind do ID devolve false quando o registro não existe", "A execução informa a quantidade de linhas afetadas"],
      correct: 2,
      explanation: "Uma ou mais linhas afetadas sinalizam Updated. Zero linhas sinaliza NotFound.",
    },
    {
      prompt: "O que acontece com a descrição anterior quando o PUT omite description?",
      options: ["A descrição é removida e aparece como null no JSON de resposta", "A descrição anterior permanece porque o campo não veio", "O handler devolve 422 porque a descrição é obrigatória"],
      correct: 0,
      explanation: "A descrição é opcional. Neste PUT, a omissão vira None e substitui o valor anterior.",
    },
  ],
  "09-delete": [
    {
      prompt: "Qual é o resultado do DELETE /tasks/{id} quando a tarefa é excluída?",
      options: ["200 com a tarefa removida em JSON", "404 porque a tarefa já sumiu antes de enviar a resposta", "204 com o corpo vazio"],
      correct: 2,
      explanation: "O handler traduz Deleted em NO_CONTENT. O resultado de sucesso é o status, sem corpo.",
    },
    {
      prompt: "O que acontece ao repetir a exclusão com o mesmo ID?",
      options: ["A segunda chamada retorna 404 com a mensagem de tarefa não encontrada", "A segunda chamada retorna 204 porque já não existem dados", "A segunda chamada retorna 400 porque o ID deixa de ser válido"],
      correct: 0,
      explanation: "O ID ainda pode ser usado na URL. O DELETE sem linhas afetadas produz NotFound e o handler retorna 404.",
    },
    {
      prompt: "Como o repositório distingue um ID ausente de uma falha técnica ao executar DELETE?",
      options: ["Os dois casos retornam Err com a mesma mensagem", "Zero linhas dá Ok(NotFound) e falha de execução dá Err", "Uma falha técnica dá Ok(NotFound) e um ID ausente dá Err"],
      correct: 1,
      explanation: "Zero linhas é um resultado válido para um DELETE. Um erro do banco segue pelo Result como Err.",
    },
  ],
  "10-quality": [
    {
      prompt: "Qual comando roda a suíte de testes da API concluída?",
      options: ["cargo fmt --check", "cargo test", "cargo clippy --all-targets"],
      correct: 1,
      explanation: "cargo test executa a suíte. Na versão completa desta API, o resultado esperado é de 57 testes aprovados.",
    },
    {
      prompt: "Qual comando aplica a formatação ao código Rust?",
      options: ["cargo fmt", "cargo fmt --check", "cargo clippy"],
      correct: 0,
      explanation: "cargo fmt reescreve a formatação. Com --check, ele só aponta diferenças.",
    },
    {
      prompt: "O que o Clippy acrescenta à conferência final?",
      options: ["Inicia o servidor e envia requisições de exemplo", "Recria o banco para os testes seguintes", "Analisa o código e aponta padrões que merecem revisão"],
      correct: 2,
      explanation: "O Clippy executa análises estáticas para apontar problemas ou simplificações. Os testes continuam responsáveis por conferir o comportamento.",
    },
  ],
} satisfies Record<LessonId, readonly ReviewQuestion[]>
