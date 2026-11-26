# API 01 — Tarefas com Rust, Axum e Turso

Primeira versão didática de uma API de tarefas. A aplicação possui uma única feature (`task`), organizada em domínio, aplicação e infraestrutura. Usa strings nos campos da entidade, erros como mensagens e extractors nativos do Axum (`Json`, `State` e `Path`).

## Material completo de ensino e evolução

O [site](../../../site/README.md) tem 11 aulas para construir a API do zero. A [documentação técnica](../../../docs/api_01/README.md) reúne arquitetura, HTTP, persistência, testes e orientações para a próxima API.

- [Construir do zero](../../../site/src/pages/axum/api_01/project.tsx)
- [Contrato HTTP](../../../docs/api_01/http-api.md)
- [Decisões e simplificações](../../../docs/api_01/decisions.md)
- [Preparar a API 02](../../../docs/api_01/api-02.md)
- [Verificar as aulas](../../../docs/api_01/verification.md)

## Requisitos

- Rust e Cargo instalados.
- `curl` para executar os exemplos de requisições.

O Turso roda localmente, dentro da aplicação. Não é necessário criar conta, configurar token ou instalar um servidor de banco separado.

## Executar

A partir da pasta raiz `rust-in-practice`:

```bash
cd practice/axum/api_01
cargo run
```

O Cargo instala e compila as dependências na primeira execução. O servidor fica disponível em:

```text
http://127.0.0.1:3000
```

Mantenha esse terminal aberto e use outro para enviar as requisições. Para encerrar o servidor, pressione **Ctrl+C**.

O banco `tasks.db` é criado no diretório em que o programa é executado. Ao executar os comandos acima, ele fica dentro de `api_01/`. Os dados permanecem após reiniciar o servidor. O Turso também pode criar arquivos auxiliares, como `tasks.db-wal`.

## Formatar e testar

Execute os comandos dentro de `api_01`, onde está o `Cargo.toml`:

```bash
cargo fmt
cargo clippy --all-targets
cargo test
```

Para apenas conferir a formatação:

```bash
cargo fmt --check
```

A suíte desta etapa contém **57 testes**, cobrindo domínio, casos de uso com repositório em memória, persistência real com Turso e rotas HTTP. Os testes do banco usam bancos em memória e não alteram o arquivo `tasks.db` da aplicação.

É possível filtrar os testes pelo caminho ou nome:

```bash
cargo test features::task::domain
cargo test features::task::app::usecases
cargo test features::task::infra::turso
cargo test app::tests
cargo test app::tests::delete_task
```

Se aparecer `could not find Cargo.toml`, confira se o terminal está dentro de `api_01`. Se aparecer `Blocking waiting for file lock on build directory`, outro processo está usando a pasta de compilação. Um comando suspenso com Ctrl+Z pode continuar segurando esse lock; no terminal de origem, consulte `jobs -l` e retome-o com `fg`.

## Rotas

| Método | Caminho | Sucesso |
| --- | --- | --- |
| POST | `/tasks` | `201 Created`, com a tarefa criada |
| GET | `/tasks` | `200 OK`, com um array de tarefas |
| PUT | `/tasks/{id}` | `200 OK`, com a tarefa atualizada |
| DELETE | `/tasks/{id}` | `204 No Content`, sem corpo |

## Exemplos de uso

Com o servidor rodando, defina a URL em outro terminal:

```bash
BASE_URL='http://127.0.0.1:3000'
```

O `-i` do curl exibe os cabeçalhos e o status HTTP junto do corpo da resposta.

### Criar uma tarefa

```bash
curl -i -X POST "$BASE_URL/tasks" \
  -H 'Content-Type: application/json' \
  -d '{"name":"  Estudar Rust  ","description":"Ler sobre ownership"}'
```

Resposta esperada: `201 Created`. O ID é gerado pela aplicação; o valor abaixo é apenas um exemplo:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Estudar Rust",
  "description": "Ler sobre ownership"
}
```

A descrição pode ser omitida:

```bash
curl -i -X POST "$BASE_URL/tasks" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Fazer exercícios"}'
```

Nesse caso, a resposta terá `"description": null`.

Copie o ID de uma tarefa criada e substitua o texto abaixo pelo valor real:

```bash
TASK_ID='COLE-AQUI-O-ID-RETORNADO'
```

### Listar tarefas

```bash
curl -i "$BASE_URL/tasks"
```

Resposta esperada: `200 OK`, com um array ordenado por nome e, em caso de empate, por ID. A resposta contém os mesmos campos da criação. Sem tarefas, o corpo é:

```json
[]
```

Esta versão lista todas as tarefas, sem paginação.

### Atualizar uma tarefa

```bash
curl -i -X PUT "$BASE_URL/tasks/$TASK_ID" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Revisar Rust","description":"Fazer exercícios de ownership"}'
```

Resposta esperada: `200 OK`, com o mesmo ID e os dados atualizados.

O nome é obrigatório no PUT. Omitir `description` ou enviar `null` remove a descrição anterior:

```bash
curl -i -X PUT "$BASE_URL/tasks/$TASK_ID" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Revisar Rust","description":null}'
```

Se o ID não existir, a resposta será `404 Not Found`.

### Excluir uma tarefa

```bash
curl -i -X DELETE "$BASE_URL/tasks/$TASK_ID"
```

Resposta esperada: `204 No Content`, com corpo vazio. Excluir novamente o mesmo ID retorna `404 Not Found`.

## Validações

- `name` é obrigatório na criação e na atualização. Espaços das extremidades são removidos; espaços internos são preservados.
- Após essa remoção, o nome precisa ter entre 1 e 200 caracteres.
- `description` é opcional e aceita até 5.000 caracteres. Seus espaços e quebras de linha são preservados.
- Descrição ausente ou `null` representa ausência; `""` representa uma descrição presente e vazia.
- Os limites contam caracteres com `chars()` do Rust, não bytes.
- Os IDs são gerados como UUIDs e guardados como strings. Os parâmetros das URLs são extraídos com `Path<String>`; não há validação adicional do formato UUID nessas rotas.

## Respostas de erro

O sucesso de criação, listagem e atualização é JSON. Nesta versão, os erros são respostas de texto: tanto as rejeições nativas do Axum quanto as mensagens retornadas pelos handlers.

| Status | Situação |
| --- | --- |
| `400 Bad Request` | Nome/descrição inválidos ou JSON malformado |
| `404 Not Found` | Tarefa inexistente no PUT ou DELETE |
| `405 Method Not Allowed` | Método não registrado para o caminho |
| `415 Unsupported Media Type` | Content-Type incompatível com JSON |
| `422 Unprocessable Entity` | JSON com formato incompatível, como nome ausente ou numérico |
| `500 Internal Server Error` | Falha de persistência |

Exemplo de nome inválido:

```bash
curl -i -X POST "$BASE_URL/tasks" \
  -H 'Content-Type: application/json' \
  -d '{"name":"   "}'
```

Resposta: `400 Bad Request`, com o texto:

```text
o nome da tarefa não pode ser vazio
```

## Organização do código

| Local | Responsabilidade |
| --- | --- |
| `src/main.rs` | Abre o banco, monta os serviços e inicia o servidor |
| `src/app/mod.rs` | Declara os módulos e reexporta a função de montagem do router |
| `src/app/router.rs` | Compõe as rotas e fornece o estado compartilhado |
| `src/app/tests/` | Testes HTTP separados por operação e helpers de suporte |
| `src/features/task/domain/` | Entidade Task e funções de validação |
| `src/features/task/app/interfaces/` | Contrato TaskRepository |
| `src/features/task/app/usecases/` | Casos de uso e testes com repositório em memória |
| `src/features/task/infra/services.rs` | Conecta casos de uso ao repositório Turso |
| `src/features/task/infra/http/` | Requests, respostas, handlers e rotas da feature |
| `src/features/task/infra/turso/` | Implementação do repositório e operações SQL |
| `src/infra/turso/` | Abertura do banco e criação inicial da tabela |

O domínio e a aplicação permanecem independentes de Axum, Toasty e Turso. Newtypes, paginação, extractors customizados, erros HTTP padronizados e OpenAPI estão fora do escopo desta versão. A adoção de cada recurso em outra API será uma decisão didática explícita, não uma obrigação de reproduzir todos os mecanismos da referência.
