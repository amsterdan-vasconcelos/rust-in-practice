# API 04 — desempenho do banco

Este projeto ensina a medir o desempenho do Turso em uma API Rust com Axum e
Toasty. O [benchmark do banco](docs/database-performance.md) mede o custo de
abrir e reutilizar conexões, usar o pool, preparar consultas e aproveitar o cache
SQL. A API usa listas e tarefas por usuário como cenário para essas medições.

A API 04 é construída do zero em um projeto próprio, iniciado com `cargo new`
e um banco vazio.
Siga o [início da construção](docs/development.md#construir-do-zero) para criar
seu projeto. Este repositório contém a implementação de referência concluída.

O [índice da documentação do backend](docs/README.md) reúne os capítulos sobre
regras, bibliotecas, pastas, fluxo das requisições, contrato HTTP e persistência,
além do roteiro de desenvolvimento e manutenção.

Para entender o código, comece pelo [guia de arquitetura](docs/architecture.md).
Ele mostra a inicialização, o caminho de uma requisição e onde alterar cada responsabilidade.

O [guia do pool](docs/database-pool.md) explica as cinco conexões compartilhadas,
os prazos e os testes de rollback e recuperação após cancelamento.

## Exportar o contrato HTTP

Execute dentro de `database-performance/`:

```sh
cargo run --locked --bin todo-api -- export-openapi openapi.json
```

O modo `export-openapi` gera o contrato sem carregar `.env`, iniciar o runtime,
abrir banco ou escutar uma porta. O diretório pai do destino precisa existir.
O arquivo e o endpoint `/openapi.json` usam a mesma composição de rotas.
Esta cópia não inclui frontend, pacote de contrato ou geração de cliente Orval.

## Verificações

Todos os comandos abaixo partem de `database-performance/`, onde está `Cargo.toml`.

| Comando | Função |
| --- | --- |
| `cargo fmt` | Formata o código Rust. |
| `cargo fmt --check` | Verifica a formatação sem alterar arquivos. |
| `cargo test --all-targets` | Executa a suíte normal. |
| `cargo clippy --all-targets -- -D warnings` | Analisa todos os targets, tratando warnings como erros. |
| `cargo build --release --locked` | Compila o binário otimizado. |
| `cargo run --release --locked` | Compila se necessário e inicia a API em release. |

A suíte atual tem **269 testes aprovados e 1 benchmark ignorado** em Unix.
São 253 testes do binário e 16 testes de integração que executam o processo.
Veja a [organização e o inventário](docs/testing.md).

O [benchmark Rust do banco](docs/database-performance.md) é executado manualmente
em release. Os antigos scripts Node de carga HTTP não estão nesta cópia;
o [guia de desempenho](docs/performance.md) descreve esse limite.

## Autenticação

`POST /signup` cria a conta e `POST /signin` devolve `access_token` e
`refresh_token`. Use o access token como Bearer nas rotas de listas e tarefas.
Envie o refresh token a `POST /refresh` para receber um novo par sem enviar
a senha. Cada renovação substitui o refresh token anterior. A sessão dura
até sete dias desde o login. `POST /signout` encerra a sessão do Bearer
apresentado, incluindo os tokens renovados. Cada conta só acessa suas listas
e as tarefas dessas listas.

O [guia de autenticação](docs/authentication.md) descreve a ordem didática
da implementação. O [contrato HTTP](docs/http-api.md#cadastro-login-e-logout)
traz os comandos de cadastro, login, renovação, CRUD e logout.

## Paginação

As duas listagens usam `limit` e `offset`:

```http
GET /lists?limit=50&offset=0
GET /lists/{id}/tasks?limit=50&offset=0
```

`limit` é opcional, usa 50 por padrão e deve estar entre 1 e 100. `offset` é
opcional, usa 0 por padrão e deve estar entre 0 e 4.294.967.295. Parâmetros
inválidos, repetidos ou desconhecidos retornam `400` no formato JSON de erro.

```json
{
  "items": [],
  "pagination": {
    "limit": 50,
    "offset": 0,
    "has_more": false
  }
}
```

Os registros são ordenados por nome e ID. O banco busca no máximo `limit + 1`
registros para detectar a próxima página; o registro adicional não é enviado.
Uma página vazia de uma lista existente retorna `200`. Lista inexistente retorna
`404` na listagem de tarefas, independentemente do offset.

As listagens agora retornam um objeto paginado em vez de um array direto. Não há
contagem total. Inserções, exclusões e renomeações entre requisições podem deslocar
os itens; offsets grandes também podem exigir mais trabalho do banco.

## Limites de entrada

Nomes de listas aceitam até 100 caracteres e nomes de tarefas até 200, após remover
espaços das extremidades. A descrição é opcional e aceita até 5.000 caracteres,
preservando espaços e quebras de linha; texto vazio também é válido.

Os limites dos campos contam valores Unicode (`chars()`), e não bytes. Emojis
compostos podem ocupar mais de uma posição. Campos acima do limite retornam `400`.
O corpo JSON inteiro é limitado a 64 KiB (65.536 bytes); acima disso, retorna `413`.
O recebimento do corpo deve terminar em até 10 segundos, contando todo o período
de transferência. Enviar pequenos trechos não reinicia o prazo. Se ele esgotar,
a API responde `408` com código `request_timeout` no JSON de erro.

## Encerramento

`Ctrl+C` inicia o encerramento gracioso. No Unix, `SIGTERM` também é tratado.
A API deixa de aceitar novas conexões e aguarda as requisições em andamento
terminarem antes de encerrar com código `0`. Os logs registram o sinal recebido
e a conclusão do encerramento. Essa espera tem prazo de 15 segundos a partir do
sinal. Se esgotar, a API registra a falha, força o encerramento e sai com código `1`.

O encerramento forçado pode interromper operações pendentes. Sinais como
`SIGKILL` não permitem o encerramento gracioso.

## Configuração local

Dentro de `database-performance/`, se quiser personalizar a configuração, copie o exemplo
para `.env` apenas se esse arquivo ainda não existir:

```sh
test -f .env || cp .env.example .env
JWT_SECRET="$(openssl rand -hex 32)" cargo run --locked
```

A API carrega o `.env` do diretório de execução antes de inicializar o runtime,
os logs e as configurações. Executando `cargo run` dentro de `database-performance/`, esse é o diretório usado.
Variáveis já definidas no ambiente têm prioridade sobre o arquivo.

O comando gera um segredo para essa execução. Para preservar tokens entre
reinícios locais, gere o segredo uma vez com `openssl rand -hex 32`, configure
`JWT_SECRET` no `.env` e execute `cargo run --locked`. O `.env` é ignorado
pelo Git; o `.env.example` é versionado.
Erros de sintaxe ou de leitura do arquivo impedem a inicialização da API.

## Variáveis de ambiente

| Variável | Valor padrão |
| --- | --- |
| `API_BIND_ADDRESS` | `127.0.0.1:8000` |
| `DATABASE_PATH` | `todo.db` |
| `API_ALLOWED_HOSTS` | `localhost,127.0.0.1,[::1]` |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` |
| `RUST_LOG` | `info` |
| `JWT_SECRET` | Obrigatório para iniciar o servidor. Use 64 dígitos hexadecimais aleatórios. |

Com `JWT_SECRET` já configurado, substitua valores dentro de `database-performance/`:

```sh
API_BIND_ADDRESS=127.0.0.1:8001 DATABASE_PATH=teste.db cargo run --locked
```

O endereço deve conter um IP e uma porta. Um endereço inválido ou
`DATABASE_PATH` definido com valor vazio impede a inicialização. Quando as variáveis estão ausentes,
as entradas com valor padrão assumem o valor indicado na tabela.

Falhas de inicialização são exibidas em stderr com o contexto e a cadeia de causas,
sem mensagem de panic. A API encerra com código de saída `1` nesses casos.

Caminhos relativos são resolvidos a partir do diretório de execução da API.
Executando a partir de `database-performance/`, `teste.db` fica em `database-performance/teste.db`. O diretório pai do
banco precisa existir. Também é possível usar `DATABASE_PATH=:memory:` para um
banco temporário em memória. Mantenha um arquivo de banco por etapa do curso.
Use um caminho novo, como `DATABASE_PATH=api04-aula.db`, se já abriu uma versão antiga da 04. Veja [como o Toasty registra as migrations](docs/persistence.md#migrations).

## Logs

Por padrão, a API registra eventos a partir de `info`, incluindo método, padrão da rota,
status e duração de cada requisição. A duração é medida até a produção da resposta,
sem esperar pelo envio completo do corpo. Corpos, cabeçalhos e query strings não
são incluídos nos logs de acesso. IDs de recursos são substituídos pelo padrão,
como `/lists/{id}`. Caminhos desconhecidos usam `<unmatched>` e nunca são copiados
integralmente para esse campo do log.

Os logs são escritos em stderr. Para alterar o nível, execute dentro de `database-performance/`:

```sh
RUST_LOG=debug cargo run --locked
```

Para detalhar apenas os módulos da API, mantendo as dependências em `info`:

```sh
RUST_LOG='info,todo_api=debug' cargo run --locked
```

Uma configuração inválida em `RUST_LOG` impede a inicialização da API.

## CORS

Por padrão, a API autoriza o frontend em `http://localhost:5173` e
`http://127.0.0.1:5173`. Os métodos permitidos são `GET`, `POST`, `PUT` e `DELETE`,
com os cabeçalhos `Content-Type` e `Authorization`. O middleware atende automaticamente ao preflight
`OPTIONS`. Credenciais não são habilitadas.

Para substituir as origens padrão, execute dentro de `database-performance/`:

```sh
CORS_ALLOWED_ORIGINS='http://localhost:3000,https://todo.example.com' cargo run --locked
```

Separe as origens por vírgula, sem caminhos ou barra final. Uma configuração vazia
ou inválida impede a inicialização da API. A variável pode ser definida no `.env`
ou diretamente no ambiente do processo.

As origens devem usar HTTP ou HTTPS, com host e porta válidos. Credenciais, query
strings e fragmentos também são rejeitados. A crate `url` normaliza a representação:
por exemplo, `http://LOCALHOST:80` equivale a `http://localhost`. IPv6 é aceito com
colchetes, como `http://[::1]:5173`.

Uma origem não autorizada não recebe `Access-Control-Allow-Origin`. O navegador
restringe o acesso à resposta; CORS não impede clientes como `curl` de usar a API.

## Hosts permitidos

`API_ALLOWED_HOSTS` define os nomes pelos quais a API pode ser acessada. O padrão é
`localhost,127.0.0.1,[::1]`. Uma configuração explícita substitui esse conjunto.
Use nomes separados por vírgula, sem esquema, porta, caminho ou curingas:

```dotenv
API_ALLOWED_HOSTS=localhost,127.0.0.1,[::1],api.example.com
```

As portas das requisições são validadas sintaticamente, mas a lista compara nomes
normalizados. Maiúsculas e minúsculas são equivalentes; IPv6 é normalizado e um
ponto final DNS é aceito. Hosts desconhecidos retornam `403` com `host_not_allowed`.
Hosts malformados, duplicados, ausentes no HTTP/1 ou conflitantes com uma URI
absoluta retornam `400` com `invalid_host`, quando a requisição chega ao Router.
O servidor HTTP pode rejeitar mensagens malformadas antes do Router.

A checagem também protege `/health`, `/openapi.json`, fallbacks e preflights.
`Origin`, `Forwarded` e `X-Forwarded-Host` não substituem o host de destino.
`CORS_ALLOWED_ORIGINS` configura as origens do frontend; `API_ALLOWED_HOSTS`
configura os nomes da API. São responsabilidades distintas.

## Capacidade e prazo dos cabeçalhos

O servidor atende HTTP/1 e admite até 64 conexões TCP simultâneas, incluindo
keep-alive e conexões que ainda estão enviando cabeçalhos. Conexões excedentes
são encerradas. O recebimento dos cabeçalhos tem prazo total de 10 segundos;
enviar novos trechos não reinicia esse prazo.

Há até 32 requisições em processamento compartilhadas entre as rotas. A vaga
cobre a leitura do corpo e a execução até produzir a resposta, sem aguardar seu
envio completo. O excesso recebe `503` com código `overloaded`, sem fila de espera.
Validações de host e preflights CORS são atendidos antes desse limite de handlers.
Sucesso, erros, cancelamentos e timeouts liberam as permissões automaticamente.

Esses limites controlam simultaneidade; não estabelecem cotas por minuto nem
limites para a quantidade de listas e tarefas armazenadas. O prazo do corpo é
independente do prazo dos cabeçalhos. Os valores estão em `src/config/http.rs`
e `src/config/server.rs`; não há variáveis de ambiente para alterá-los atualmente.

## Migrations e índices

O Toasty aplica [o esquema inicial](toasty/migrations/0001_initial.sql) antes
de o servidor começar a escutar. O arquivo cria usuários, listas com dono
obrigatório, tarefas e sessões. O histórico fica em `__toasty_migrations` e
permite reabrir o mesmo banco sem repetir a criação das tabelas.

Para evoluir o esquema, adicione outro SQL em `toasty/migrations/` e registre
sua versão em `toasty/history.toml`. Cada migration roda em uma transação.
Os índices compostos `lists(owner_id, name, id)` e
`tasks(list_id, name, id)` atendem os filtros e a ordenação das listagens.
