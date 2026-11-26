# Contrato HTTP da API 01

[Índice](README.md) · [Exemplos curl](../../practice/axum/api_01/README.md#exemplos-de-uso) · [Fluxos internos](request-flows.md)

## Endereço e representação

O main escuta `http://127.0.0.1:3000`. Todos os dados são compartilhados; não há autenticação ou associação a usuário nesta aula.

Request bodies de POST e PUT devem usar `Content-Type: application/json`. Respostas de sucesso com dados usam application/json. Os erros dos handlers são `(StatusCode, String)`, e as rejeições de Json são as nativas do Axum; os erros básicos testados usam text/plain. Não existe envelope `{ "message": ... }` ou `{ "code": ... }`.

## Matriz de rotas

| Método | Caminho | Entrada | Sucesso | Ausência |
| --- | --- | --- | --- | --- |
| POST | /tasks | name e description opcional | 201 + tarefa | Não se aplica |
| GET | /tasks | Sem corpo necessário | 200 + array | Array vazio |
| PUT | /tasks/{id} | name e description opcional | 200 + tarefa atualizada | 404 |
| DELETE | /tasks/{id} | ID, sem corpo necessário | 204 sem corpo | 404 |

Não há GET /tasks/{id}, listas, health check ou OpenAPI nesta versão. O Router nativo trata caminhos e métodos não registrados.

## Campos

| Campo | Onde aparece | Tipo e significado |
| --- | --- | --- |
| id | Resposta e parâmetro de URL | String; UUID gerado pela aplicação na criação |
| name | POST, PUT e respostas | String obrigatória, normalizada e validada |
| description | POST, PUT e respostas | String ou null; ausente na entrada equivale a None |

Os DTOs de request não possuem `deny_unknown_fields`. Portanto, campos JSON extras são ignorados pelo comportamento padrão do Serde. Isso é diferente da referência mais avançada, que rejeita campos desconhecidos. Um campo extra `id` não define a identidade da tarefa.

Os parâmetros são Path<String>. Não se faz parse de UUID nas rotas: um texto qualquer que não corresponda a um registro é ausência, não automaticamente 400.

## POST /tasks

Entrada:

```json
{"name":"  Estudar Rust  ","description":"  Ler sobre ownership\nFazer exercícios  "}
```

Sucesso 201, com ID ilustrativo:

```json
{"id":"550e8400-e29b-41d4-a716-446655440000","name":"Estudar Rust","description":"  Ler sobre ownership\nFazer exercícios  "}
```

O nome recebe trim, mas a descrição conserva sua formatação. O ID é criado a cada sucesso. A resposta só é produzida depois de save terminar.

## GET /tasks

Resposta 200:

```json
[
  {"id":"UUID-1","name":"Estudar Rust","description":null},
  {"id":"UUID-2","name":"Revisar Rust","description":"Exercícios"}
]
```

Os IDs acima são marcadores ilustrativos. A coleção é ordenada por nome e ID, sem paginação ou envelope. Não há registros: `[]` com 200. Falha de leitura: 500 com `não foi possível listar as tarefas`.

## PUT /tasks/{id}

Entrada:

```json
{"name":"Revisar Rust","description":"Texto novo"}
```

O ID permanece. O nome não pode ser omitido. A operação substitui os campos editáveis:

| Entrada para description | Efeito |
| --- | --- |
| "texto" | Substitui pelo texto |
| "" | Mantém uma descrição presente e vazia |
| null | Remove a descrição |
| Campo ausente | Remove a descrição |

Nome/descrição inválidos não alteram o registro. A validação acontece antes da busca efetiva pelo ID, pois é a execução do UPDATE que informa ausência. Com dados válidos, repetir o mesmo PUT continua retornando 200 enquanto a tarefa existir. Não se cria registro quando o ID está ausente.

## DELETE /tasks/{id}

Sucesso 204 com corpo vazio. Zero linhas afetadas resulta em 404 com `tarefa não encontrada`. Repetir a exclusão encontra ausência. Não há JSON de confirmação.

## Regras de domínio refletidas na borda

| Valor | Resultado |
| --- | --- |
| Nome "" ou apenas espaços/quebras de linha | 400 |
| Nome com 200 caracteres após trim | Aceito |
| Nome com 201 caracteres após trim | 400 |
| Descrição com 5.000 caracteres | Aceita |
| Descrição com 5.001 caracteres | 400 |
| Descrição ausente ou null | Ausência |
| Descrição "" ou apenas espaços | Aceita e preservada |

A contagem usa `chars()` do Rust, ou seja, valores escalares Unicode. Não conta bytes nem necessariamente caracteres visuais compostos por vários valores Unicode.

## Erros e rejeições

| Status | Produzido por | Exemplos |
| --- | --- | --- |
| 400 | Validação do handler ou rejeição nativa de JSON | Nome inválido, descrição longa, JSON malformado |
| 404 | Handler de PUT/DELETE | ID sem registro correspondente |
| 405 | Router nativo | Método não registrado para caminho existente |
| 415 | Json nativo | Content-Type incompatível |
| 422 | Json nativo | Name ausente, numérico ou outro formato incompatível |
| 500 | Handler | Falha de criação/listagem/atualização/exclusão |

Exemplos de texto retornado por validação:

```text
o nome da tarefa não pode ser vazio
o nome não pode exceder 200 caracteres
a descrição não pode exceder 5000 caracteres
```

Mensagens fixas de falha interna:

```text
não foi possível criar a tarefa
não foi possível listar as tarefas
não foi possível atualizar a tarefa
não foi possível excluir a tarefa
```

A redação detalhada das rejeições de Json pertence ao Axum; os testes verificam os status e o tipo de conteúdo, não congelam todos os textos do framework. Outras rejeições nativas, como limite padrão do corpo, continuam valendo sem middleware customizado. Não há classificação de conflito 409, banco ocupado 503, código de erro de aplicação ou normalização de todas as respostas.

## Verificação do contrato

Os testes HTTP estão em [app/tests](../../practice/axum/api_01/src/app/tests/mod.rs). Eles executam o router via Tower oneshot, com banco real em memória. A ausência de listener nos testes evita depender da porta 3000, mas significa que eles não testam TCP real, cabeçalhos recebidos por socket ou sinais de processo.
