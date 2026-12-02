# Aplicação e regras

[Índice da documentação](README.md)

## Finalidade

A API 03 ensina autenticação e autorização no projeto `rust-in-practice`. O backend permite organizar tarefas em listas como
“Escola” e “Compras”. Cada usuário autenticado opera sobre suas próprias listas
e as tarefas dessas listas.

As features `list` e `task` têm domínio, aplicação e adaptadores HTTP/SQLite.
A feature `user` usa `SignUp` para receber
`UserName`, `UserEmail` e `UserPassword`, pede um `UserPasswordHash` ao contrato
`PasswordHasher` e salva pelo `UserRepository`. O resultado `SaveUserOutcome`
distingue `Created` de `EmailAlreadyExists`. Os testes do caso de uso usam implementações
falsas. O adaptador SQLite e o hash com Argon2 têm testes próprios em infraestrutura.
O caso de uso `SignIn` verifica a senha e devolve o ID do usuário. A emissão e
a revogação de JWT passam pela infraestrutura HTTP e pela persistência no SQLite.

## Modelo de dados

```mermaid
erDiagram
    USERS o|--o{ LISTS : possui
    LISTS ||--o{ TASKS : contem
    USERS {
        TEXT id PK
        TEXT name
        TEXT email UK
        TEXT password_hash
    }
    LISTS {
        TEXT id PK
        TEXT owner_id FK
        TEXT name
    }
    TASKS {
        TEXT id PK
        TEXT list_id FK
        TEXT name
        TEXT description "opcional"
    }
```

Uma lista pode existir sem tarefas. Listas novas têm um proprietário. Cada tarefa pertence a exatamente uma lista.
Excluir uma lista exclui suas tarefas por uma chave estrangeira com
`ON DELETE CASCADE`. Excluir uma tarefa preserva a lista e as demais tarefas.

Os IDs são UUIDs gerados pela aplicação antes da persistência. O cliente não
escolhe o ID de um novo registro. O banco os armazena como texto; as entidades
usam tipos específicos. UUID é um identificador, não um hash do conteúdo.

Nomes iguais são permitidos. A API protege listas e tarefas com autenticação
HTTP e usa `lists.owner_id` para identificar o proprietário. As tarefas têm
ID, lista, nome e descrição opcional.

## Tipos do domínio

| Tipo | Conteúdo e responsabilidade |
| --- | --- |
| `List` | Entidade com `id: ListId` e `name: ListName`. |
| `ListId` | UUID de lista; geração com `new()`, parsing com `FromStr` e formatação com `Display`. |
| `ListName` | Nome validado e normalizado de uma lista. |
| `Task` | Entidade com `id`, `list_id`, `name` e descrição opcional. |
| `TaskId` | UUID de tarefa, distinto de `ListId` mesmo tendo a mesma representação. |
| `TaskName` | Nome validado e normalizado de uma tarefa. |
| `TaskDescription` | Texto validado de uma descrição. A ausência é representada por `Option`. |

São exemplos do pattern **newtype**: uma struct envolve um valor, restringe sua
construção e dá significado a ele. Isso evita trocar um `TaskId` por um `ListId`
acidentalmente e evita passar nomes inválidos para os casos de uso.

`TryFrom<String>` valida nomes e descrições. `as_str()` empresta o texto sem
copiá-lo; `into_inner()` consome o newtype e entrega a `String` às respostas HTTP.
Nomes que já chegam sem espaços nas extremidades reaproveitam a string recebida.
Entidades implementam `Clone` quando é necessário obter uma cópia explícita.

## Validações

| Campo | Regra |
| --- | --- |
| Nome da lista | Obrigatório, não vazio após `trim()`, até 100 caracteres. |
| Nome da tarefa | Obrigatório, não vazio após `trim()`, até 200 caracteres. |
| Descrição da tarefa | Opcional, até 5.000 caracteres, sem remover espaços ou quebras de linha. |
| Referência à lista | Precisa apontar para uma lista do usuário autenticado no momento da gravação. |

Os limites de texto contam valores Unicode com `chars()`, não bytes nem caracteres
visuais compostos. Espaços internos dos nomes são preservados. A descrição vazia
`""` é válida e é diferente de ausência (`null`).

No HTTP, os requests rejeitam campos desconhecidos. As regras do domínio
continuam sendo aplicadas em chamadas que não passam pelo HTTP e na reconstrução
de entidades a partir do banco.

## Operações e seus resultados

| Caso de uso | Resultado principal |
| --- | --- |
| `CreateList` | Gera o ID, salva e devolve a lista. |
| `GetList` | Devolve `Some(List)` ou `None` quando não existe. |
| `ListLists` | Devolve uma página de listas. |
| `UpdateList` | Atualiza o nome; devolve a lista atualizada ou `None`. |
| `DeleteList` | Devolve `DeleteListOutcome::Deleted` ou `DeleteListOutcome::NotFound`. |
| `CreateTask` | Gera o ID e salva; lista inexistente produz `ListNotFound`. |
| `ListTasks` | Devolve uma página; distingue lista inexistente de lista vazia. |
| `UpdateTask` | Atualiza o nome e aplica a mudança de descrição. Devolve a tarefa ou `None`. |
| `DeleteTask` | Devolve `DeleteTaskOutcome::Deleted` ou `DeleteTaskOutcome::NotFound`. |
| `SignUp` | Validações garantidas pelos tipos; gera hash pelo contrato e salva; email duplicado produz `EmailAlreadyExists`. |

O HTTP converte ausência de recurso em `404`. `None` ou a variante `NotFound`
nesses contratos não significam falha de conexão; erros de persistência viajam
em `Result::Err`, preservando sua causa original.

No contrato do repositório, a atualização de listas usa
`UpdateListOutcome::{Updated, NotFound}`. O caso de uso converte esse resultado
em `Some(List)` ou `None`, entregando os dados da lista atualizada quando existe.
A atualização de tarefas já devolve `Option<Task>` e mantém esse contrato.

O comando de atualização guarda `DescriptionChange`. `Keep` preserva a
descrição, `Clear` remove e `Set(TaskDescription)` substitui pelo texto validado.
`Task` guarda apenas o estado da descrição em `Option<TaskDescription>`.
O HTTP exige o nome e converte descrição ausente, `null` e texto nas três
variantes. A atualização preserva o `list_id`.

As listagens usam `limit` e `offset`, ordenam por nome e ID e informam `has_more`.
Não calculam uma contagem total. Consulte os formatos em [Contrato HTTP](http-api.md).

## Limites do escopo

O banco SQLite é local, em arquivo ou em memória. CORS e validação de host não substituem autenticação. A rota `/health`
apenas confirma que o servidor responde; não faz uma consulta ao banco a cada chamada.
