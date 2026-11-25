# Persistência e evolução do banco

[Índice da documentação](README.md)

O banco atual é local e acessado pelo driver Turso do Toasty. `DATABASE_PATH` define o
arquivo; o padrão é `todo.db` no diretório de execução. A aplicação não está
configurada para acessar o serviço remoto Turso. `:memory:` é usado em diversos
testes e também pode ser configurado para execução temporária.

## Toasty na infraestrutura

`ListRow`, `TaskRow` e `UserRow` representam tabelas do Turso. Cada modelo é `pub` em um módulo privado, o que permite o uso pelos adaptadores irmãos. Os campos ficam privados e são acessados pelos métodos de conversão do próprio modelo. Os adaptadores convertem esses modelos em entidades e validam novamente os newtypes ao ler os dados. O Toasty gera o INSERT de lista e consultas tipadas, como a busca de um usuário por email. A listagem de tarefas usa SQL explícito para distinguir uma lista inacessível de uma página vazia.

O driver oficial do Turso atende tanto as consultas tipadas quanto o SQL explícito. Os adaptadores usam `toasty::sql::statement` quando precisam da quantidade de linhas afetadas e `toasty::sql::query` quando precisam ler linhas. `bind` passa cada valor ao driver. Campos opcionais, como a descrição da tarefa, recebem um tipo SQL explícito quando o valor pode ser `NULL`.

## Estrutura SQL

| Tabela | Colunas | Restrições principais |
| --- | --- | --- |
| `lists` | `id TEXT`, `name TEXT`, `owner_id TEXT` | ID é chave primária. `owner_id` é obrigatório e referencia `users.id`. |
| `tasks` | `id TEXT`, `list_id TEXT`, `name TEXT`, `description TEXT` | ID é chave primária; só a descrição aceita `NULL`; lista é chave estrangeira. |
| `users` | `id TEXT`, `name TEXT`, `email TEXT`, `password_hash TEXT` | ID é chave primária; email é único com `COLLATE NOCASE`; todos os campos são `NOT NULL`. |
| `refresh_sessions` | `id TEXT`, `user_id TEXT`, `token_hash TEXT`, `expires_at INTEGER` | ID da sessão como chave primária; hash SHA-256 único; conta como chave estrangeira. |
| `__toasty_migrations` | `id`, `name`, `applied_at` | Histórico mantido pelo migrador do Toasty. |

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
`has_more`. Índices não tornam offsets profundos gratuitos. Veja os
[benchmarks do banco](database-performance.md) para medir esses custos.

## Migrations

Na primeira execução da `api_04`, aponte `DATABASE_PATH` para um banco vazio,
como `api04-aula.db`. Use o mesmo arquivo nas próximas execuções para manter os
dados. Cada API do curso tem seu próprio banco. A versão anterior da 04 tinha
outro histórico, então use um arquivo novo também se já tiver rodado aquela versão.

A [migration inicial](../toasty/migrations/0001_initial.sql) cria usuários,
listas com dono obrigatório, tarefas, sessões e os índices acima. O
[histórico](../toasty/history.toml) registra o arquivo. A abertura do banco
incorpora o conjunto ao binário via `toasty::embed_migrations!()` e o aplica
antes de iniciar o Axum.

O Toasty grava cada migration concluída em `__toasty_migrations`. Uma
reinicialização pula as versões já registradas e preserva os dados. O
driver Turso aplica cada migration em sua própria transação. Se uma falhar,
a API interrompe o startup e as migrations anteriores já concluídas continuam
registradas.

Para evoluir o esquema, crie outro arquivo SQL, registre sua versão em
`toasty/history.toml` e preserve os arquivos que já foram aplicados. Separe
instruções distintas com o marcador `-- #[toasty::breakpoint]` usado no SQL
inicial. Teste a criação de banco vazio e a reabertura com dados ao mexer no
esquema. [Guia de migrations do Toasty](https://tokio-rs.github.io/toasty/nightly/guide/schema-management.html#embedding-migrations)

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
atualizada. A atualização filtra pelo dono da lista. Consome o resultado e valida a entidade antes do commit; uma falha
nessa reconstrução não deve confirmar uma alteração parcialmente aceita.

Na atualização de lista, o número de linhas alteradas indica se a lista foi encontrada para aquele dono.
O caso de uso monta a lista com o ID e o nome validados que enviou ao adaptador.
Exclusões também usam a quantidade de linhas afetadas. A exclusão das tarefas
da lista fica a cargo do `ON DELETE CASCADE`, sem um loop de DELETEs na aplicação.

## Renovar uma sessão

A renovação usa `UPDATE ... WHERE token_hash = ? AND expires_at > ? RETURNING ...`
em uma transação de escrita. O hash antigo sai da tabela na mesma gravação que
coloca o hash novo. A aplicação assina o JWT antes do commit, para preservar o
refresh anterior se a emissão falhar. O prazo absoluto mantém o valor do login.

O middleware confirma a sessão pelo ID e pela conta assinados no JWT. Apagar a
sessão no logout invalida todos os tokens associados. A exclusão de uma conta
também remove suas sessões em cascata. O identificador da sessão é obrigatório
nos JWTs, assim o middleware sempre valida o mesmo tipo de vínculo no banco.

## Pool, escopos e erros

Os repositórios compartilham um `toasty::Db`. `connect(&db)` obtém uma
conexão com as chaves estrangeiras habilitadas e configura o prazo para
bloqueios. As queries e transações usam a conexão emprestada e o Toasty
gerencia a devolução ao pool. Veja o [guia do pool](database-pool.md).

Os adaptadores traduzem erros do driver e do pool para os erros dos contratos
de cada feature. Causas originais são preservadas com `#[source]` e
`Box<dyn std::error::Error + Send + Sync>`. Banco ocupado e certos erros de
aquisição são classificados como indisponibilidade temporária; outras falhas,
incluindo constraints inesperadas, chegam ao tratamento interno. A camada HTTP
decide status e mensagem pública, sem expor detalhes SQL ao cliente.

O driver oficial do Turso gerencia o cache de statements usado pelo Toasty.
