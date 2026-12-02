import type { ReviewQuestion } from "~/components/lesson/LessonReview"
import type { LessonId } from "./course"

export const reviews = {
  "setup": [
    {
      prompt: "Qual ferramenta envia as requisições HTTP nas aulas?",
      options: ["xh", "rustc", "Cargo"],
      correct: 0,
      explanation: "O xh envia a requisição e mostra a resposta do servidor.",
    },
    {
      prompt: "O que mise use -g faz?",
      options: ["Cria o projeto Rust", "Registra a ferramenta na configuração global do usuário", "Envia uma requisição HTTP"],
      correct: 1,
      explanation: "A opção -g disponibiliza a ferramenta antes mesmo de criar a pasta do curso.",
    },
    {
      prompt: "Que comando verifica se o compilador está disponível?",
      options: ["xh --version", "cargo init", "rustc --version"],
      correct: 2,
      explanation: "rustc identifica o compilador. O Cargo usa esse compilador para montar o projeto.",
    },
  ],
  "project": [
    {
      prompt: "De onde você roda cargo init nesta aula?",
      options: ["De dentro de src", "Da pasta de outra API pronta", "Da nova pasta authentication-and-configuration"],
      correct: 2,
      explanation: "cargo init usa a pasta atual.",
    },
    {
      prompt: "Para que serve --name todo-api?",
      options: ["Define o nome do pacote e do binário gerado", "Cria uma pasta com esse nome", "Define o nome do banco SQLite"],
      correct: 0,
      explanation: "A pasta pode ter um nome diferente do pacote.",
    },
    {
      prompt: "Quando Cargo.lock aparece?",
      options: ["Depois de enviar a primeira requisição HTTP", "Na primeira resolução de dependências pelo Cargo", "Somente após compilar em release"],
      correct: 1,
      explanation: "O Cargo registra as versões resolvidas para as próximas execuções.",
    },
  ],
  "user-domain": [
    {
      prompt: "Por que usar UserPassword e UserPasswordHash?",
      options: ["Para guardar duas cópias da mesma senha", "Para distinguir a credencial digitada do valor armazenado", "Para fazer o UUID da conta caber na senha"],
      correct: 1,
      explanation: "Com tipos distintos, o código pode exigir o hash na entidade e a senha no momento da verificação.",
    },
    {
      prompt: "O que acontece com espaços na senha digitada?",
      options: ["São removidos como no nome", "São trocados por hífens", "São preservados"],
      correct: 2,
      explanation: "A senha precisa manter seus caracteres para que a verificação reproduza a entrada digitada.",
    },
    {
      prompt: "Em que ponto um UserEmail valida a entrada?",
      options: ["Na conversão para o tipo", "Quando o HTTP monta a resposta", "Quando o banco lista os usuários"],
      correct: 0,
      explanation: "O construtor falível concentra a regra e o campo privado mantém o valor protegido.",
    },
  ],
  "user-application": [
    {
      prompt: "O que SignIn devolve em caso de sucesso?",
      options: ["O ID do usuário autenticado", "O hash da senha persistida", "Um cabeçalho HTTP completo"],
      correct: 0,
      explanation: "O caso de uso confirma a identidade. A camada HTTP vai criar a sessão depois.",
    },
    {
      prompt: "O que o login verifica quando o e-mail não existe?",
      options: ["Toda a tabela de usuários", "Um hash de apoio, antes de rejeitar as credenciais", "O token de acesso que o cadastro criou"],
      correct: 1,
      explanation: "O caminho de conta ausente também faz trabalho de verificação, reduzindo uma diferença óbvia de tempo.",
    },
    {
      prompt: "Por que injetar PasswordHasher?",
      options: ["Para colocar SQL no SignIn", "Para escrever a senha na resposta", "Para testar a regra de autenticação com outro verificador"],
      correct: 2,
      explanation: "O caso de uso depende da capacidade de verificar, então o teste controla o resultado sem usar Argon2id.",
    },
  ],
  "password-hashing": [
    {
      prompt: "Por que gerar salt para cada hash?",
      options: ["Para deixar a senha disponível em texto", "Para usar o e-mail como chave do JWT", "Para que a mesma senha possa produzir hashes diferentes"],
      correct: 2,
      explanation: "O salt integra o cálculo e acompanha o hash. O verificador recupera esses dados na hora de conferir.",
    },
    {
      prompt: "Onde roda o cálculo mais pesado?",
      options: ["Em spawn_blocking", "Durante a serialização do JSON", "No parser de UUID"],
      correct: 0,
      explanation: "spawn_blocking separa a operação bloqueante do executor de tarefas assíncronas.",
    },
    {
      prompt: "O que fica guardado na conta?",
      options: ["Uma senha criptografada para leitura posterior", "O hash codificado com parâmetros e salt", "Um JWT com a senha"],
      correct: 1,
      explanation: "O login verifica uma nova entrada contra o hash. O servidor não precisa recuperar a senha original.",
    },
  ],
  "list-domain": [
    {
      prompt: "Que dado o repositório deve receber ao salvar uma lista?",
      options: ["O nome enviado no cadastro, em vez de um ID", "O ID da conta proprietária, além dos dados da lista", "O limite da primeira página"],
      correct: 1,
      explanation: "O ID do usuário chega ao repositório como argumento separado e será gravado como owner_id.",
    },
    {
      prompt: "Para que serve ListId?",
      options: ["Substituir a identificação da conta", "Reservar uma página de resultados", "Identificar a lista com um tipo distinto do ID de usuário"],
      correct: 2,
      explanation: "IDs podem usar UUID por dentro e ainda representar coisas distintas.",
    },
    {
      prompt: "Onde a lista valida o nome?",
      options: ["Ao construir ListName", "Na busca de um JWT", "Na serialização da página"],
      correct: 0,
      explanation: "ListName guarda apenas um nome que passou pela validação.",
    },
  ],
  "list-application": [
    {
      prompt: "Qual ID os casos de uso passam ao repositório além do ID do recurso?",
      options: ["O UserId da conta que faz a operação", "O ID da sessão como se fosse o ID da lista", "O ID do próximo item da página"],
      correct: 0,
      explanation: "O filtro por proprietário precisa chegar ao adaptador de persistência.",
    },
    {
      prompt: "Para que serve buscar um registro além de limit?",
      options: ["Para expor o total de registros", "Para descobrir has_more", "Para zerar o offset"],
      correct: 1,
      explanation: "O elemento extra sinaliza uma página seguinte e fica fora da resposta.",
    },
    {
      prompt: "Por que o repositório falso participa do teste?",
      options: ["Para abrir uma conexão SQLite no caso de uso", "Para assinar um JWT", "Para controlar o resultado e observar os argumentos"],
      correct: 2,
      explanation: "O teste exercita as decisões da aplicação por meio do contrato.",
    },
  ],
  "task-domain": [
    {
      prompt: "Qual tipo representa a lista da tarefa?",
      options: ["UserPasswordHash", "TaskName", "ListId"],
      correct: 2,
      explanation: "ListId guarda o vínculo da tarefa com sua lista.",
    },
    {
      prompt: "Descrição ausente e descrição vazia significam a mesma coisa?",
      options: ["São valores distintos", "Sim, a API remove espaços e apaga todo vazio", "Sim, ambas são UUIDs"],
      correct: 0,
      explanation: "Option pode representar ausência e Some pode guardar uma string vazia.",
    },
    {
      prompt: "Onde fica validado o limite de caracteres da descrição?",
      options: ["No ID da conta", "No tipo TaskDescription", "Na assinatura do JWT"],
      correct: 1,
      explanation: "O domínio pode validar a descrição sem depender do transporte HTTP.",
    },
  ],
  "task-application": [
    {
      prompt: "Por que passar UserId até o repositório de tarefas?",
      options: ["Para transformar o nome em senha", "Para verificar o dono por meio da lista da tarefa", "Para trocar a descrição por um UUID"],
      correct: 1,
      explanation: "A autorização filtra a lista que contém a tarefa.",
    },
    {
      prompt: "O que significa None na listagem de tarefas?",
      options: ["A lista existe e a página é vazia", "O primeiro item tem descrição vazia", "A lista está ausente ou inacessível"],
      correct: 2,
      explanation: "Uma lista visível sem resultados produz uma coleção vazia dentro de Some.",
    },
    {
      prompt: "Que campo uma atualização de tarefa mantém?",
      options: ["O ListId original", "O texto de descrição anterior mesmo após enviar null", "A posição na página"],
      correct: 0,
      explanation: "A atualização muda o nome e pode alterar a descrição. O vínculo com a lista é preservado.",
    },
    {
      prompt: "Qual variante troca o nome e conserva a descrição atual?",
      options: ["DescriptionChange::Clear", "DescriptionChange::Keep", "DescriptionChange::Set"],
      correct: 1,
      explanation: "Keep preserva a descrição mesmo quando o nome da tarefa muda.",
    },
  ],
  "configuration": [
    {
      prompt: "Qual valor tem prioridade sobre a mesma chave em .env?",
      options: ["A variável já configurada no ambiente", "Uma chave vazia inferida pelo Axum", "O último valor enviado no JSON"],
      correct: 0,
      explanation: "A leitura consulta o ambiente antes de recorrer ao arquivo, sem alterar as variáveis do processo.",
    },
    {
      prompt: "Qual configuração é obrigatória para iniciar o servidor?",
      options: ["RUST_LOG", "JWT_SECRET", "DATABASE_PATH"],
      correct: 1,
      explanation: "Os tokens são assinados com um segredo fornecido ao processo. A API tem valores padrão para banco e logs.",
    },
    {
      prompt: "O que o CORS configura nesta API?",
      options: ["A lista de destinos aceitos no cabeçalho Host", "O nível de logs usado pelo servidor", "As origens que o navegador pode autorizar a acessar a API"],
      correct: 2,
      explanation: "O navegador aplica CORS. A aplicação ainda autentica o usuário e verifica a propriedade.",
    },
    {
      prompt: "O que acontece quando DATABASE_PATH está presente, mas contém só espaços?",
      options: ["A API usa todo.db", "A configuração devolve EmptyDatabasePath", "A API usa um banco em memória"],
      correct: 1,
      explanation: "O valor presente chega ao validador como Some. O validador aplica trim, detecta que o caminho está vazio e devolve um erro.",
    },
    {
      prompt: "O que a camada de hosts devolve para um destino válido que ficou fora da lista permitida?",
      options: ["403 com host_not_allowed", "400 com invalid_host", "408 com request_timeout"],
      correct: 0,
      explanation: "Um destino válido passa pela leitura da autoridade. O status 403 vem depois, quando o hostname fica fora da lista de destinos permitidos.",
    },
  ],
  "database": [
    {
      prompt: "Onde o SQLx registra uma migração aplicada?",
      options: ["No access token", "Na configuração de CORS", "Em _sqlx_migrations"],
      correct: 2,
      explanation: "O histórico fica no próprio banco e acompanha as versões executadas.",
    },
    {
      prompt: "Por que ativar chaves estrangeiras nas opções de conexão?",
      options: ["Porque cada conexão precisa aplicar as restrições", "Para gerar o segredo JWT", "Para ordenar as listas pelo nome"],
      correct: 0,
      explanation: "A opção vale para as conexões do pool, inclusive quando ele abre uma nova.",
    },
    {
      prompt: "Por que os testes em memória usam uma conexão mantida aberta?",
      options: ["Porque cada teste precisa compartilhar os mesmos dados", "Porque o esquema vive enquanto sua conexão existe", "Porque o modo WAL precisa estar sempre ligado"],
      correct: 1,
      explanation: "O pool com uma vaga e sem expiração mantém o mesmo banco entre as operações.",
    },
  ],
  "user-sqlite": [
    {
      prompt: "O que impede dois cadastros com o mesmo e-mail no banco?",
      options: ["A ordenação por nome", "A restrição de unicidade da coluna", "O método Debug"],
      correct: 1,
      explanation: "A restrição continua valendo quando duas requisições chegam próximas.",
    },
    {
      prompt: "Onde a linha guardada volta a ser um User?",
      options: ["No cabeçalho Authorization", "Em AppConfig", "No mapeamento de UserRow"],
      correct: 2,
      explanation: "O adaptador lê campos do banco e reconstrói os tipos de domínio.",
    },
    {
      prompt: "Qual valor da senha o repositório recebe?",
      options: ["O hash codificado", "O texto digitado", "O cabeçalho do JWT"],
      correct: 0,
      explanation: "O caso de uso pede a transformação da senha antes de persistir.",
    },
  ],
  "list-sqlite": [
    {
      prompt: "Onde entra owner_id ao buscar uma lista?",
      options: ["No mesmo WHERE que restringe o ID", "Somente depois de exibir os dados", "Em uma ordenação de e-mails"],
      correct: 0,
      explanation: "O banco só entrega a lista quando os dois filtros combinam.",
    },
    {
      prompt: "O que limita a página às listas da conta?",
      options: ["O tamanho do JWT", "O filtro aplicado antes de LIMIT e OFFSET", "O nome do banco"],
      correct: 1,
      explanation: "A paginação deve contar os itens acessíveis a quem chama.",
    },
    {
      prompt: "Para que consultar o plano de uma busca?",
      options: ["Para decodificar a sessão", "Para substituir os testes do resultado", "Para verificar se a consulta usa o índice esperado"],
      correct: 2,
      explanation: "O plano informa como o banco pretende buscar e ordenar os registros.",
    },
  ],
  "task-sqlite": [
    {
      prompt: "Por que a listagem de tarefas parte da tabela de listas?",
      options: ["Para ler o refresh token", "Para mudar a descrição", "Para distinguir lista visível vazia de lista inacessível"],
      correct: 2,
      explanation: "O LEFT JOIN mantém a lista visível mesmo quando a página não encontra tarefas.",
    },
    {
      prompt: "O que EXISTS verifica na atualização?",
      options: ["Se há lista ligada à tarefa e pertencente à conta", "Se há qualquer usuário cadastrado", "Se o cliente enviou uma origem CORS"],
      correct: 0,
      explanation: "A atualização afeta apenas uma tarefa com lista acessível ao usuário.",
    },
    {
      prompt: "Quando a atualização com RETURNING confirma a transação?",
      options: ["Antes de rodar o UPDATE", "Depois de converter a linha retornada para Task", "Depois de enviar a resposta HTTP"],
      correct: 1,
      explanation: "Ao falhar na conversão, a transação é descartada sem confirmar a escrita.",
    },
  ],
  "services": [
    {
      prompt: "O que um clone de SqlitePool compartilha neste projeto?",
      options: ["Uma nova cópia de todas as tabelas", "O acesso ao mesmo pool", "A senha digitada pelo usuário"],
      correct: 1,
      explanation: "Os serviços recebem handles para a mesma infraestrutura.",
    },
    {
      prompt: "Quem escolhe Argon2PasswordHasher para o cadastro?",
      options: ["O cliente que envia JSON", "O domínio UserId", "A montagem de UserServices"],
      correct: 2,
      explanation: "O caso de uso recebe a implementação do contrato de hash.",
    },
    {
      prompt: "O que o teste de serviços de tarefas verifica?",
      options: ["Que é possível criar e listar na mesma base", "Que o navegador aceita todos os hosts", "Que uma sessão dura para sempre"],
      correct: 0,
      explanation: "O teste liga as dependências reais antes de exercitar a camada HTTP.",
    },
  ],
  "sessions": [
    {
      prompt: "Qual token vai em Authorization nas rotas de listas?",
      options: ["O access token", "O refresh token", "O hash Argon2id"],
      correct: 0,
      explanation: "O JWT de acesso acompanha as requisições a recursos protegidos.",
    },
    {
      prompt: "O que acontece com o refresh token após a renovação?",
      options: ["Ele vira o UUID da lista", "Ele é substituído por um novo", "Ele continua válido até o próximo login"],
      correct: 1,
      explanation: "A rotação grava o novo hash. A credencial anterior deixa de corresponder à sessão.",
    },
    {
      prompt: "Por que consultar a sessão ao validar um Bearer assinado?",
      options: ["Para buscar a senha em texto", "Para decidir a origem CORS", "Para rejeitar uma sessão encerrada ou expirada"],
      correct: 2,
      explanation: "A assinatura confirma a integridade do token. A sessão persistida informa se ele ainda pode ser usado.",
    },
  ],
  "http-foundation": [
    {
      prompt: "Qual a função de um extrator em Axum?",
      options: ["Tornar público o pool do banco", "Definir o algoritmo de hash", "Obter e validar uma parte da requisição"],
      correct: 2,
      explanation: "Um extrator pode ler path, query ou JSON e produzir um erro de entrada padronizado.",
    },
    {
      prompt: "O que o prazo de leitura do corpo limita?",
      options: ["Quanto tempo o cliente pode levar para enviar o corpo inteiro", "O tempo de validade do JWT", "O número de páginas da listagem"],
      correct: 0,
      explanation: "Esse prazo protege a leitura do pedido HTTP e é independente da sessão.",
    },
    {
      prompt: "O que acontece ao iniciar o encerramento gracioso?",
      options: ["O servidor exclui todo.db", "O servidor para de aceitar conexões e aguarda o trabalho em andamento por um prazo", "O cliente precisa renovar a senha"],
      correct: 1,
      explanation: "A aplicação dá tempo para as requisições em andamento antes de encerrar.",
    },
  ],
  "auth-http": [
    {
      prompt: "O que POST /signin devolve quando a senha é válida?",
      options: ["O hash Argon2id e a senha original", "Um access token e um refresh token", "A lista de todos os usuários"],
      correct: 1,
      explanation: "O handler abre uma sessão depois que SignIn confirma a identidade.",
    },
    {
      prompt: "Como o router protege POST /signout?",
      options: ["Exige um nome de lista", "Aceita o JWT como parte da URL", "Coloca a rota no grupo que valida o Bearer"],
      correct: 2,
      explanation: "O middleware obtém a sessão atual do token de acesso antes de encerrar a sessão.",
    },
    {
      prompt: "De onde vem o segredo usado para montar JwtIssuer?",
      options: ["Da configuração validada na inicialização", "De um campo de cada requisição JSON", "Do UserId do primeiro cadastro"],
      correct: 0,
      explanation: "O servidor lê o segredo uma vez e passa seus bytes ao emissor.",
    },
  ],
  "list-http": [
    {
      prompt: "De onde o handler obtém o dono de uma nova lista?",
      options: ["Da identidade autenticada na requisição", "De owner_id enviado pelo cliente no JSON", "Da primeira lista do banco"],
      correct: 0,
      explanation: "O middleware fornece o UserId após validar a credencial.",
    },
    {
      prompt: "O que acontece ao consultar listas sem token?",
      options: ["A API devolve as listas de todos", "A API responde 401", "A API devolve 201"],
      correct: 1,
      explanation: "O router protege as rotas de lista antes de chamar os handlers.",
    },
    {
      prompt: "Qual resposta recebe uma conta autenticada ao tentar ler a lista alheia?",
      options: ["200 com os dados da lista", "201 com uma cópia", "404"],
      correct: 2,
      explanation: "O filtro de proprietário torna o recurso inacessível para aquela conta.",
    },
  ],
  "task-http": [
    {
      prompt: "Qual rota lista as tarefas de uma lista?",
      options: ["GET /tasks", "GET /signin", "GET /lists/{id}/tasks"],
      correct: 2,
      explanation: "A consulta usa o ID da lista para filtrar e autorizar as tarefas.",
    },
    {
      prompt: "O que uma requisição PUT faz com list_id?",
      options: ["Mantém a lista original da tarefa", "Move a tarefa para o usuário do JWT", "Apaga a lista atual"],
      correct: 0,
      explanation: "O caso de uso atualiza o nome e aplica a instrução de descrição mantendo a lista original.",
    },
    {
      prompt: "Quais dados atuam na autorização de uma tarefa?",
      options: ["O nome da tarefa e o limite da página", "A identidade da conta e o dono da lista da tarefa", "A versão do Cargo e o CORS"],
      correct: 1,
      explanation: "O handler leva o usuário autenticado até o repositório, que verifica a lista.",
    },
    {
      prompt: "O que acontece ao omitir description em PUT /tasks/{id}?",
      options: ["O campo é apagado", "A API responde 422", "A descrição existente é preservada"],
      correct: 2,
      explanation: "A chave ausente vira Keep. Para apagar a descrição, envie a chave com null.",
    },
  ],
  "auth-tests": [
    {
      prompt: "Como provar que o filtro realmente separa duas contas?",
      options: ["Testar apenas tokens sem assinatura", "Criar recursos com uma conta e tentar acessá-los com a outra", "Verificar só a página de saúde"],
      correct: 1,
      explanation: "O teste precisa passar pela autenticação com uma conta válida que não é dona do recurso.",
    },
    {
      prompt: "O que acontece ao repetir um refresh token já rotacionado?",
      options: ["Ele cria outra sessão ao lado da atual", "Ele apaga a lista usada no teste", "A renovação é recusada"],
      correct: 2,
      explanation: "O hash do token anterior não corresponde mais ao valor guardado.",
    },
    {
      prompt: "Qual sessão o logout encerra?",
      options: ["A sessão identificada pelo Bearer apresentado", "Todas as sessões de todas as contas", "A do último cadastro, mesmo sem Bearer"],
      correct: 0,
      explanation: "O servidor remove a sessão identificada no token verificado.",
    },
  ],
  "http-tests": [
    {
      prompt: "O que o endpoint /openapi.json descreve?",
      options: ["Rotas, entradas, respostas e exigência de Bearer", "As senhas recarregadas do banco", "O conteúdo de todas as listas"],
      correct: 0,
      explanation: "O contrato é gerado a partir da mesma composição de rotas da aplicação.",
    },
    {
      prompt: "Qual resposta o corpo acima do limite deve receber?",
      options: ["201", "413", "204"],
      correct: 1,
      explanation: "O código 413 sinaliza que o corpo excede o limite configurado de 64 KiB.",
    },
    {
      prompt: "O que os testes de host e de CORS verificam?",
      options: ["Se a senha foi escrita no log", "Se a migração terminou", "Políticas HTTP diferentes da propriedade dos dados"],
      correct: 2,
      explanation: "Host e origem tratam a requisição HTTP. A autorização da conta continua sendo verificada separadamente.",
    },
  ],
  "quality": [
    {
      prompt: "Por que iniciar o binário em um teste de integração?",
      options: ["Para trocar o domínio por um mock HTTP", "Para remover a configuração do servidor", "Para verificar o comportamento do processo real"],
      correct: 2,
      explanation: "Esses testes observam porta, ambiente, resposta pela rede e código de saída.",
    },
    {
      prompt: "Que comando analisa o código e trata os avisos como erros?",
      options: ["cargo clippy --all-targets -- -D warnings", "cargo fmt --check", "xh GET /health"],
      correct: 0,
      explanation: "Clippy roda lints e -D warnings faz avisos reprovarem a verificação.",
    },
    {
      prompt: "O que Ctrl+C inicia enquanto a API está rodando?",
      options: ["A rotação do refresh token", "O encerramento gracioso com prazo", "A exportação do OpenAPI"],
      correct: 1,
      explanation: "O sinal faz o servidor parar de aceitar novas conexões e aguardar o trabalho em curso.",
    },
  ],
} satisfies Record<LessonId, readonly ReviewQuestion[]>
