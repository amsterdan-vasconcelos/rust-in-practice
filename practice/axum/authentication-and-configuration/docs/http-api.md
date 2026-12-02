# Contrato HTTP

[Índice da documentação](README.md)

O endereço padrão é `http://127.0.0.1:8000`. Os exemplos abaixo usam esse endereço
e os hosts permitidos padrão. Listas e tarefas exigem um token de acesso e são
filtradas pelo usuário autenticado.

## Rotas

| Método | Caminho | Sucesso | `operation_id` no OpenAPI |
| --- | --- | --- | --- |
| `POST` | `/signup` | `201`, usuário criado | `signup` |
| `POST` | `/signin` | `200`, par de tokens | `signin` |
| `POST` | `/refresh` | `200`, novo par de tokens | `refresh` |
| `POST` | `/signout` | `204`, sem corpo | `signout` |
| `POST` | `/lists` | `201`, lista criada | `createList` |
| `GET` | `/lists` | `200`, página de listas | `listLists` |
| `GET` | `/lists/{id}` | `200`, lista | `getList` |
| `PUT` | `/lists/{id}` | `200`, lista atualizada | `updateList` |
| `DELETE` | `/lists/{id}` | `204`, sem corpo | `deleteList` |
| `POST` | `/tasks` | `201`, tarefa criada | `createTask` |
| `GET` | `/lists/{id}/tasks` | `200`, página de tarefas | `listTasks` |
| `PUT` | `/tasks/{id}` | `200`, tarefa atualizada | `updateTask` |
| `DELETE` | `/tasks/{id}` | `204`, sem corpo | `deleteTask` |

Há também `GET /health`, que retorna o texto `API funcionando`, e
`GET /openapi.json`, que entrega o documento OpenAPI. O health check confirma que
o servidor responde; não testa o banco. Essas duas rotas não são operações de
negócio registradas pelos atributos `utoipa::path`.

Não existem `GET /tasks` nem `GET /tasks/{id}`. Para consultar tarefas, use a
listagem da lista à qual pertencem.

## Cadastro, login e logout

Cadastro e login são públicos. Envie os dados em JSON.

```sh
curl -i http://127.0.0.1:8000/signup \
  -H 'Content-Type: application/json' \
  -d '{"name":"Maria","email":"maria@example.com","password":"minha-senha"}'

curl -i http://127.0.0.1:8000/signin \
  -H 'Content-Type: application/json' \
  -d '{"email":"maria@example.com","password":"minha-senha"}'
```

Cadastro devolve `id`, `name` e `email`. Email já cadastrado retorna `409`.
Login devolve `access_token`, `refresh_token`, `token_type: "Bearer"`,
`expires_in: 900` e `refresh_expires_in: 604800`. Os prazos estão em segundos.
Credenciais incorretas retornam `401`. As respostas com tokens usam
`Cache-Control: no-store`.

Copie os dois tokens para usar nos exemplos.

```sh
TOKEN='cole-aqui-o-access-token'
REFRESH_TOKEN='cole-aqui-o-refresh-token'
```

### Renovar o acesso

Quando precisar de outro JWT, envie somente o refresh token em JSON. O JWT pode
já ter expirado.

```sh
curl -i http://127.0.0.1:8000/refresh \
  -H 'Content-Type: application/json' \
  -d "{\"refresh_token\":\"$REFRESH_TOKEN\"}"
```

A resposta tem o mesmo formato do login, com um novo par de tokens. Atualize
as duas variáveis. A API deixa o refresh anterior inválido e mantém o prazo
original de sete dias da sessão. Um refresh inválido, já usado ou expirado
retorna `401`.

### Encerrar a sessão

Depois do CRUD, envie um POST sem corpo com um JWT válido.

```sh
curl -i -X POST http://127.0.0.1:8000/signout \
  -H "Authorization: Bearer $TOKEN"
```

O logout responde `204` e revoga a sessão do JWT apresentado. Tanto os
access tokens quanto o refresh token dessa sessão passam a receber `401`.
Outros logins da mesma conta continuam ativos.

## Listas

Criar uma lista:

```sh
curl -i http://127.0.0.1:8000/lists \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Compras"}'
```

Resposta `201`, com um UUID gerado pela aplicação:

```json
{"id":"51d8854e-0f56-4891-810f-5ce1e056bde2","name":"Compras"}
```

Para os próximos exemplos, substitua os IDs pelos valores realmente retornados:

```sh
LIST_ID='51d8854e-0f56-4891-810f-5ce1e056bde2'

curl -i "http://127.0.0.1:8000/lists/$LIST_ID" -H "Authorization: Bearer $TOKEN"

curl -i -X PUT "http://127.0.0.1:8000/lists/$LIST_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Compras da semana"}'
```

O nome é obrigatório, tem espaços das extremidades removidos e deve conter entre
1 e 100 caracteres após essa remoção. Nomes iguais são permitidos. A atualização
devolve a mesma estrutura da criação, com o nome atualizado e o ID preservado.

## Tarefas

Crie uma tarefa usando o ID de uma lista existente:

```sh
curl -i http://127.0.0.1:8000/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d "{\"list_id\":\"$LIST_ID\",\"name\":\"Comprar pão\",\"description\":\"Na padaria\"}"
```

Exemplo de resposta `201`:

```json
{
  "id": "e78f3bd9-69a3-4163-9153-1d11425beac9",
  "list_id": "51d8854e-0f56-4891-810f-5ce1e056bde2",
  "name": "Comprar pão",
  "description": "Na padaria"
}
```

Os campos usam `snake_case`: o campo é `list_id`, não `listId`. `name` é
obrigatório, passa por trim e aceita até 200 caracteres. `description` aceita
até 5.000 caracteres, preserva espaços e pode estar ausente, ser `null` ou ser
uma string vazia. Ausente e `null` significam ausência de descrição; `""` é uma
descrição presente e vazia na criação. A resposta sempre contém a chave `description`.

Atualizar uma tarefa:

```sh
TASK_ID='e78f3bd9-69a3-4163-9153-1d11425beac9'

curl -i -X PUT "http://127.0.0.1:8000/tasks/$TASK_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Comprar pão integral","description":null}'
```

`PUT /tasks/{id}` exige `name`. O campo `description` controla a alteração da descrição.

| Exemplo de corpo | Efeito |
| --- | --- |
| `{"name":"Comprar pão integral"}` | Mantém a descrição atual. |
| `{"name":"Comprar pão integral","description":null}` | Apaga a descrição. |
| `{"name":"Comprar pão integral","description":"Na padaria"}` | Substitui a descrição pelo texto. |

Uma string vazia é armazenada como texto vazio. A tarefa continua na lista original.

Nos corpos de criação e atualização, campos desconhecidos são rejeitados.
Por exemplo, não envie `id` ao criar nem `list_id` ao atualizar uma tarefa.
Os limites de texto contam `chars()` de Rust, não bytes nem caracteres visuais
compostos por vários valores Unicode.

## Listagens e paginação

```sh
curl -i 'http://127.0.0.1:8000/lists?limit=20&offset=0' -H "Authorization: Bearer $TOKEN"
curl -i "http://127.0.0.1:8000/lists/$LIST_ID/tasks?limit=20&offset=0" -H "Authorization: Bearer $TOKEN"
```

As duas rotas retornam o mesmo envelope, com o DTO correspondente em `items`:

```json
{
  "items": [],
  "pagination": {"limit":20,"offset":0,"has_more":false}
}
```

| Parâmetro | Padrão | Valores aceitos |
| --- | --- | --- |
| `limit` | `50` | Inteiro entre `1` e `100`. |
| `offset` | `0` | Inteiro entre `0` e `4294967295`. |

Parâmetros desconhecidos, repetidos ou inválidos retornam `400`. As páginas são
ordenadas por nome e ID. Para a próxima página, some `limit` a `offset` enquanto
`has_more` for verdadeiro. Não há contagem total de registros.

Lista existente sem tarefas, ou página além dos itens existentes, retorna `200`
com `items: []`. Lista inexistente ou de outra conta retorna `404` na listagem de tarefas, mesmo
com offset alto. Alterações entre requisições podem deslocar registros entre
páginas; não há uma fotografia única de todas as páginas.

## Exclusão

Depois dos exemplos de criação e consulta:

```sh
curl -i -X DELETE "http://127.0.0.1:8000/tasks/$TASK_ID" -H "Authorization: Bearer $TOKEN"
curl -i -X DELETE "http://127.0.0.1:8000/lists/$LIST_ID" -H "Authorization: Bearer $TOKEN"
```

Sucesso retorna `204` sem JSON. Excluir uma lista também exclui suas tarefas.
Excluir novamente um recurso que já não existe retorna `404`.

## Erros

Os extractors, handlers e middlewares da aplicação usam este envelope:

```json
{"code":"invalid_request","message":"o nome da lista não pode ser vazio"}
```

| Status | `code` | Situação |
| --- | --- | --- |
| `400` | `invalid_request` | Nome/descrição, UUID ou paginação inválidos. |
| `400` | `invalid_host` | Host ausente, malformado, duplicado ou conflitante. |
| `401` | `unauthorized` | Credenciais inválidas no login, refresh inválido ou Bearer ausente, inválido, expirado ou revogado. |
| `403` | `host_not_allowed` | Host válido fora da allowlist. |
| `404` | `not_found` | Recurso inexistente, recurso de outra conta ou rota inexistente. |
| `405` | `method_not_allowed` | Método incompatível com a rota; preserva o cabeçalho `Allow`. |
| `408` | `request_timeout` | Recebimento do corpo ultrapassou 10 segundos. |
| `409` | `conflict` | Email já cadastrado. |
| `400`, `413`, `415`, `422` | `invalid_json` | Sintaxe inválida, corpo grande, Content-Type incompatível ou formato de dados incompatível. |
| Conforme rejeição do Axum | `invalid_path` | Falha de extração do caminho; UUID inválido tratado por `ApiPath` usa `invalid_request`. |
| `503` | `overloaded` | As 32 vagas de requisições estão ocupadas. |
| `503` | `service_unavailable` | Banco ocupado ou pool temporariamente indisponível. |
| `500` | `internal_error` | Falha interna, incluindo persistência; detalhes ficam nos logs. |

Por exemplo, `{"name":` produz JSON inválido (`400`), enquanto `{"name":123}`
ou um campo desconhecido produz formato incompatível (`422`). Nome composto
apenas por espaços é JSON válido, mas viola a regra de domínio (`400`).

Esse envelope não cobre falhas que impedem a mensagem de chegar ao Router:
rejeição do protocolo HTTP, estouro do limite TCP ou prazo dos cabeçalhos podem
encerrar a conexão sem resposta JSON. Consulte os
[limites operacionais](../README.md#capacidade-e-prazo-dos-cabeçalhos).

## OpenAPI e futuro cliente web

```sh
curl http://127.0.0.1:8000/openapi.json
```

Os atributos nos handlers descrevem paths, corpos, schemas, respostas e
`operation_id`. `utoipa-axum` reúne as operações dos routers de cada feature.
O endpoint entrega JSON; não há interface Swagger UI instalada.

Também é possível gerar o mesmo documento em arquivo, dentro de `authentication-and-configuration/`:

```sh
cargo run --locked --bin todo-api -- export-openapi openapi.json
```

Esse modo não inicializa o servidor nem abre o banco. O diretório pai do
arquivo precisa existir. Esta cópia não inclui pacote de contrato, configuração
Orval ou geração de cliente web.

Os testes em `src/app/tests/` verificam comportamento e partes relevantes do
contrato, incluindo respostas de erro e schemas. O compilador não garante que
todo erro produzido esteja declarado no OpenAPI: ao alterar um handler ou
middleware, revise também os atributos e os testes.
