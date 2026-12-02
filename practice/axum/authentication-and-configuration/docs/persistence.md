# Persistência e evolução do banco

[Índice da documentação](README.md)

A API acessa um banco SQLite local com SQLx. `DATABASE_PATH` define o
arquivo, com `todo.db` no diretório de execução como padrão. Use `:memory:`
para um banco temporário, como fazemos na maioria dos testes.

## SQLx na infraestrutura

Os adaptadores escrevem o SQL explicitamente e passam os valores a `bind`,
usando os parâmetros `?1`, `?2` e assim por diante. Uma escrita simples usa
`sqlx::query(...).execute(...)` e `rows_affected()`. As leituras podem usar
`query_as` para decodificar uma linha e `fetch_optional` quando a ausência
faz parte da operação. Vincular um `Option<&str>` grava texto ou `NULL`.

`ListRow`, `TaskRow` e `UserRow` representam as colunas lidas. O derive
`sqlx::FromRow` mapeia colunas para campos, e os métodos de conversão validam
os newtypes ao reconstruir as entidades. A listagem de tarefas examina o
resultado de um `LEFT JOIN` antes de converter as linhas.

## Estrutura SQL

| Tabela | Colunas | Restrições principais |
| --- | --- | --- |
| `lists` | `id TEXT`, `name TEXT`, `owner_id TEXT` | ID é chave primária. `owner_id` é obrigatório e referencia `users.id`. |
| `tasks` | `id TEXT`, `list_id TEXT`, `name TEXT`, `description TEXT` | ID é chave primária; só a descrição aceita `NULL`; lista é chave estrangeira. |
| `users` | `id TEXT`, `name TEXT`, `email TEXT`, `password_hash TEXT` | ID é chave primária; email é único com `COLLATE NOCASE`; todos os campos são `NOT NULL`. |
| `refresh_sessions` | `id TEXT`, `user_id TEXT`, `token_hash TEXT`, `expires_at INTEGER` | ID da sessão como chave primária; hash SHA-256 único; conta como chave estrangeira. |
| `_sqlx_migrations` | Inclui `version`, `description`, `installed_on`, `success` e `checksum` | Histórico e integridade das migrations aplicadas. |

Os IDs são UUIDs produzidos pela aplicação e persistidos como texto, sem
autoincremento. A chave estrangeira `tasks.list_id` referencia `lists.id` com
`ON DELETE CASCADE`. Cada conexão é configurada com `PRAGMA foreign_keys = ON`;
declarar a chave no SQL sem habilitá-la na conexão não seria suficiente.

As regras de trim e tamanho de textos são implementadas nos newtypes do domínio,
não como `CHECK` no esquema atual. As consultas de leitura também reconstroem
esses tipos. Alterações manuais no banco podem produzir dados que o domínio
rejeita; a leitura então retorna erro de persistência, sem criar uma entidade
inválida silenciosamente. Os nomes não têm restrição de unicidade.

## Índices e páginas

| Índice | Consulta atendida |
| --- | --- |
| `lists(owner_id, name, id)` | Filtro pelo proprietário e ordenação da página de listas. |
| `tasks(list_id, name, id)` | Filtro por lista e ordenação interna da página de tarefas. |
| `refresh_sessions(expires_at)` | Limpeza de sessões expiradas ao iniciar novo login. |
| `refresh_sessions(user_id)` | Localiza sessões pelo usuário na exclusão em cascata. |

A chave primária já oferece busca por ID. O índice composto de tarefas começa
em `list_id`, a coluna usada no filtro. A consulta de tarefas usa uma subconsulta
paginada e `LEFT JOIN`; sua ordenação externa ainda pode exigir trabalho extra.
Os testes `query_plans.rs` verificam os planos das consultas de produção.

Valores de entrada são enviados como parâmetros SQL, com `?1`, `?2` etc. As
listagens usam `LIMIT` e `OFFSET`, buscando um item adicional para detectar
`has_more`. O banco ainda precisa percorrer os registros descartados pelo `OFFSET`.

## Migrations

Ao começar do zero, use um arquivo vazio, como `api03-aula.db`. A
[migration inicial](../migrations/0001_initial.sql) cria as tabelas, as chaves
estrangeiras e os índices. `sqlx::migrate!()` incorpora a pasta `migrations/`
ao binário. O servidor só começa a escutar depois que o migrador termina.

A abertura usa uma transação de escrita para reunir a validação do esquema
e a aplicação das migrations. Se dois processos iniciarem no mesmo arquivo,
um espera a validação e as migrations do outro terminarem. O SQLx registra
as versões em `_sqlx_migrations` e usa o checksum para conferi-las ao reabrir.
Para evoluir o esquema, acrescente um novo arquivo SQL numerado e preserve os
arquivos já aplicados. `build.rs` faz o Cargo detectar alterações na pasta de
migrations. [Documentação de sqlx::migrate!](https://docs.rs/sqlx/0.9.1/sqlx/macro.migrate.html)

Um arquivo compatível da API 03 anterior, com o mesmo esquema de usuários,
listas, tarefas e sessões, pode ser reaproveitado. Pare a versão anterior e
trabalhe com uma cópia do banco na primeira execução. A API confere as
definições das quatro tabelas, incluindo as chaves, a unicidade e as exclusões
em cascata. Quando o esquema é compatível, a migration conserva os registros
e acrescenta o histórico do SQLx. Tokens existentes continuam sujeitos ao
segredo e aos prazos originais. Um esquema incompatível interrompe a
inicialização antes de registrar a migration. Nesse caso, use um arquivo novo
ou prepare uma conversão específica dos dados.

## Resultados das escritas

Os contratos dos repositórios usam enums para descrever os resultados esperados:

| Operação | Resultado em `Ok` |
| --- | --- |
| Atualizar nome da lista | `UpdateListOutcome::{Updated, NotFound}` |
| Excluir lista | `DeleteListOutcome::{Deleted, NotFound}` |
| Excluir tarefa | `DeleteTaskOutcome::{Deleted, NotFound}` |
| Criar tarefa | `SaveTaskOutcome::{Created, ListNotFound}` |

UPDATE de lista e DELETE são instruções filtradas por ID e dono, sem uma
consulta prévia de existência. A quantidade de linhas afetadas determina a
variante retornada. Repetir uma exclusão retorna `NotFound`. O caso de uso de
atualização de lista converte `Updated` em `Some(List)` e `NotFound` em `None`.
A atualização de tarefas já retorna `Option<Task>` e permanece assim.

Falhas técnicas continuam em `Err(ListRepositoryError)` ou
`Err(TaskRepositoryError)`, com categoria e causa original preservadas.
Os handlers mantêm os mesmos status e corpos HTTP; esses enums são contratos
internos, não novos campos nas respostas JSON.

## Operações que precisam observar um estado consistente

### Criar tarefa

`save_task.rs` usa `INSERT ... SELECT ... WHERE EXISTS` para inserir somente se
a lista pertencer ao usuário. O resultado informa `Created` ou `ListNotFound`. Não há uma
consulta de existência seguida de um INSERT independente, intervalo em que a
lista poderia desaparecer. A chave estrangeira continua sendo a proteção final
da relação entre as tabelas.

### Listar tarefas

`find_tasks_by_list.rs` consulta a lista e sua página de tarefas na mesma
instrução, usando `LEFT JOIN`. Nenhuma linha significa lista inexistente ou de outra conta;
uma linha com os campos da tarefa nulos significa lista existente sem tarefas
naquela página. O adaptador devolve `None` ou `Some(Vec::new())`, respectivamente.
Assim, o handler consegue distinguir `404` de `200` com página vazia.

### Atualizar e excluir

`update_task.rs` usa transação e `UPDATE ... RETURNING` para devolver a tarefa
atualizada. A condição `EXISTS` filtra pelo dono da lista. No mesmo
`UPDATE`, `CASE` mantém a coluna quando a instrução é `Keep`. Para `Clear`
usa `NULL`, e para `Set` usa o texto. A mesma transação valida a tarefa
devolvida antes do commit. Se a reconstrução falhar, o rollback preserva
o nome e a descrição anteriores.

Na atualização de lista, o número de linhas alteradas indica se a lista foi encontrada para aquele dono.
O caso de uso monta a lista com o ID e o nome validados que enviou ao adaptador.
Exclusões também usam a quantidade de linhas afetadas. A exclusão das tarefas
da lista fica a cargo do `ON DELETE CASCADE`, sem um loop de DELETEs na aplicação.

## Renovar uma sessão

A renovação usa `UPDATE ... WHERE token_hash = ? AND expires_at > ? RETURNING ...`
em uma transação iniciada com `BEGIN IMMEDIATE`. O hash antigo sai da tabela na mesma gravação que
coloca o hash novo. A aplicação assina o JWT antes do commit, para preservar o
refresh anterior se a emissão falhar. O prazo absoluto mantém o valor do login.

O middleware confirma a sessão pelo ID e pela conta assinados no JWT. Apagar a
sessão no logout invalida todos os tokens associados. A exclusão de uma conta
também remove suas sessões em cascata. O identificador da sessão é obrigatório
nos JWTs, assim o middleware sempre valida o mesmo tipo de vínculo no banco.

## Pool, escopos e erros

Os repositórios compartilham um `SqlitePool`. Consultas simples recebem
`&SqlitePool` e o SQLx obtém e devolve a conexão. Uma sequência atômica usa
uma transação e envia todas as instruções para a conexão que a transação
mantém emprestada. Veja o [guia do pool](database-pool.md).

Os adaptadores preservam a causa original do `sqlx::Error`. Violações de
constraints conservam uma categoria própria. `SQLITE_BUSY`, `SQLITE_LOCKED`
e indisponibilidade do pool são tratados como falhas temporárias. A camada
HTTP decide o status e a mensagem que o cliente recebe, sem expor detalhes SQL.
