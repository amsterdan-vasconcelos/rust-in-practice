# Contrato HTTP da API 02

[Índice](README.md) · [Fluxos](request-flows.md)

Base local: http://127.0.0.1:3000. O servidor usa todo.db no diretório de execução. Todos os dados são compartilhados entre clientes; não há autenticação, usuário/tenant ou autorização por recurso.

## Rotas e formatos de sucesso

| Método | Caminho | Entrada | Sucesso |
| --- | --- | --- | --- |
| GET | /health | — | 200, texto API funcionando |
| POST | /lists | name | 201, ListResponse |
| GET | /lists | query limit/offset | 200, PageResponse<ListResponse> |
| GET | /lists/{id} | UUID no caminho | 200, ListResponse |
| PUT | /lists/{id} | UUID e name | 200, ListResponse |
| DELETE | /lists/{id} | UUID | 204, corpo vazio |
| POST | /tasks | list_id, name, description opcional | 201, TaskResponse |
| GET | /lists/{id}/tasks | UUID da lista, query limit/offset | 200, PageResponse<TaskResponse> |
| PUT | /tasks/{id} | UUID, name, description opcional | 200, TaskResponse |
| DELETE | /tasks/{id} | UUID | 204, corpo vazio |

Não existem GET /tasks e GET /tasks/{id}. Não existe endpoint para mover uma tarefa de lista, PATCH ou busca textual. UUIDs são strings no JSON, mas são newtypes dentro do domínio.

## DTOs e regras de entrada

ListResponse contém id e name. TaskResponse contém id, list_id, name e description; description é sempre emitida, com string ou null. IDs gerados usam UUID v4. IDs recebidos são interpretados como UUID; não se exige versão v4 nem representação canônica no input.

| Campo | Regra |
| --- | --- |
| name da lista | Obrigatório, String, trim nas pontas, de 1 a 100 chars() |
| name da tarefa | Obrigatório, String, trim nas pontas, de 1 a 200 chars() |
| list_id no POST da tarefa | Obrigatório, String interpretável como ListId, lista deve existir na gravação |
| description | Opcional; até 5000 chars(); sem trim; null/omissão → None |

Chars() conta valores escalares Unicode, não bytes nem necessariamente caracteres percebidos pelo usuário como grafemas. Espaços internos dos nomes são preservados. Uma descrição vazia ou só com espaços é uma string presente e válida. Todos os DTOs de request rejeitam campos desconhecidos.

## Semântica do PUT

PUT exige name. No caso de tarefas, substitui a descrição: omitir description ou enviar null remove a descrição anterior. Para mantê-la, o cliente precisa reenviá-la. id e list_id não são alterados. Enviar list_id no PUT é campo desconhecido e resulta em 422.

Um UUID válido ausente retorna 404; um parâmetro de caminho inválido retorna 400. Uma segunda exclusão do mesmo ID retorna 404. A resposta 204 não tem corpo JSON, nem mesmo {} ou null.

## Paginação

| Parâmetro | Tipo e intervalo | Default |
| --- | --- | --- |
| limit | u32, de 1 a 100 | 50 |
| offset | u32, de 0 a 4294967295 | 0 |

limit/offset são aceitos nas duas rotas de coleção. Parâmetros desconhecidos e repetidos são rejeitados; nomes como skip não são aliases. Números negativos, texto, frações, overflow e valores vazios retornam 400. Paginação inválida é rejeitada antes de o handler consultar a existência de uma lista com UUID válido.

```json
{
  "items": [],
  "pagination": { "limit": 2, "offset": 0, "has_more": false }
}
```

O SQL ordena por name e id; na tarefa, filtra antes por list_id. has_more indica que foi encontrado pelo menos um registro extra além do limite. Não há total, número de páginas ou next_url. Uma lista existente sem tarefas, ou com offset além do fim, retorna 200 com items vazio. Uma lista inexistente retorna 404.

## Contrato de erro

```json
{
  "code": "invalid_request",
  "message": "o nome da lista não pode ser vazio"
}
```

| Status | code | Situação |
| --- | --- | --- |
| 400 | invalid_request | Regra de domínio, UUID do caminho ou query inválidos |
| 400 | invalid_json | JSON malformado |
| 404 | not_found | Rota, lista ou tarefa ausente |
| 405 | method_not_allowed | Método não suportado pela rota; o Axum fornece Allow |
| 413 | invalid_json | Corpo JSON excede o limite padrão aplicado pelo Axum |
| 415 | invalid_json | Content-Type incompatível com Json |
| 422 | invalid_json | JSON não corresponde ao DTO: campo obrigatório ausente, tipo errado, campo desconhecido |
| 503 | service_unavailable | Busy ou BusySnapshot classificados pelo adaptador |
| 500 | internal_error | Outras falhas de persistência, inclusive restrição inesperada ou dado armazenado inválido |

ApiJson preserva status/mensagem de JsonRejection e chama IntoCommand apenas depois de desserializar. ApiError serializa code/message e application/json. Não se transforma todo 400 em invalid_request. Mensagens nativas de desserialização podem mudar com as dependências; não são um texto estável inventado por esta API.

Erros internos usam mensagens genéricas. ConstraintViolation não vira 409 nesta versão. 503 não implementa espera/retry nem exige Retry-After. Não há logging de causas descartadas.

## Exercício completo com xh

Use o [xh instalado na aula de ambiente](lessons/setup.md). Na raiz de `lists-and-tasks`, inicie o servidor e deixe esse terminal aberto.

```bash
cargo run
```

Em outro terminal, verifique se a API está respondendo e crie uma lista de teste. `--print=hb` mostra a linha de status, os cabeçalhos e o corpo da resposta. Use `campo=valor` para enviar texto no JSON e `campo==valor` para montar um parâmetro na URL.

```bash
xh --print=hb GET http://127.0.0.1:3000/health
xh --print=hb POST http://127.0.0.1:3000/lists "name=  Escola  "
```

Copie o ID retornado e substitua `ID_DA_LISTA` em cada comando abaixo.

```bash
xh --print=hb GET http://127.0.0.1:3000/lists limit==2 offset==0
xh --print=hb GET http://127.0.0.1:3000/lists/ID_DA_LISTA
xh --print=hb PUT http://127.0.0.1:3000/lists/ID_DA_LISTA name=Estudos
xh --print=hb POST http://127.0.0.1:3000/tasks list_id=ID_DA_LISTA "name=Estudar Rust" "description=Ler sobre ownership"
```

Copie também o ID da tarefa e substitua `ID_DA_TAREFA`. O segundo PUT omite a descrição para remover o valor anterior.

```bash
xh --print=hb GET http://127.0.0.1:3000/lists/ID_DA_LISTA/tasks limit==2 offset==0
xh --print=hb PUT http://127.0.0.1:3000/tasks/ID_DA_TAREFA "name=Revisar Rust" "description=Texto novo"
xh --print=hb PUT http://127.0.0.1:3000/tasks/ID_DA_TAREFA "name=Revisar Rust"
xh --print=hb DELETE http://127.0.0.1:3000/tasks/ID_DA_TAREFA
xh --print=hb GET http://127.0.0.1:3000/lists/ID_DA_LISTA/tasks
```

Depois de excluir a tarefa, a listagem da lista existente retorna 200 com uma página vazia. Para observar a cascata com os dados de teste, crie outra tarefa e exclua a lista.

```bash
xh --print=hb POST http://127.0.0.1:3000/tasks list_id=ID_DA_LISTA "name=Exercício de cascata"
xh --print=hb DELETE http://127.0.0.1:3000/lists/ID_DA_LISTA
xh --print=hb GET http://127.0.0.1:3000/lists/ID_DA_LISTA/tasks
```

A exclusão da lista remove suas tarefas. A última consulta retorna 404 porque a lista já não existe. Use apenas os dados criados para o exercício.

## Exemplos de rejeição

Os casos abaixo exibem o status e o corpo de erro. Em respostas 4xx, o xh também sinaliza falha ao terminal.

```bash
# 400 invalid_request: nome vazio após trim.
xh --print=hb POST http://127.0.0.1:3000/lists "name=   "

# 422 invalid_json: campo desconhecido.
xh --print=hb POST http://127.0.0.1:3000/lists name=Teste extra:=true

# 400 invalid_request: limite fora do intervalo.
xh --print=hb GET http://127.0.0.1:3000/lists limit==0

# 400 invalid_request: UUID inválido.
xh --print=hb GET http://127.0.0.1:3000/lists/invalid

# 415 invalid_json: tipo de conteúdo incompatível.
xh --print=hb POST http://127.0.0.1:3000/lists Content-Type:text/plain name=Teste
```

A reprodução das aulas verifica os testes Rust e o router com Tower. Os exemplos com xh são exercícios manuais que usam o servidor TCP local.
