# Persistência com Turso local

[Índice](README.md) · [Arquitetura](architecture.md) · [Testes](testing.md)

## Banco e conexões

O driver Turso do Toasty abre `turso:todo.db` a partir do diretório em que `cargo run` é executado. Os testes usam `turso::memory:`. A base roda no processo e esta API mantém os seus próprios scripts de criação.

O `toasty::Db` é o handle compartilhado pelos serviços e repositórios. O Toasty gerencia as conexões. A função `connect` pega uma conexão desse pool e executa `PRAGMA foreign_keys = ON` antes de usá-la no SQL explícito que depende da integridade referencial.

`ListRow` e `TaskRow` representam tabelas na infraestrutura. Cada modelo é `pub` em um módulo privado, o que permite o uso pelos adaptadores irmãos. Os campos ficam privados e são acessados pelos métodos de conversão do próprio modelo. Os repositórios reconstroem entidades e validam os valores lidos. Usamos `toasty::sql::statement` para escritas que retornam a quantidade de linhas afetadas e `toasty::sql::query` para operações que retornam linhas. Os valores entram com `bind`. A descrição opcional das tarefas usa `bind_typed` com `Type::Text`, incluindo quando o valor é `NULL`.


## Esquema

### `0001_create_lists.sql`

```sql
CREATE TABLE IF NOT EXISTS lists (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL
);
```

### `0002_index_lists.sql`

```sql
CREATE INDEX IF NOT EXISTS lists_name_id_idx ON lists(name, id);
```

### `0003_create_tasks.sql`

```sql
CREATE TABLE IF NOT EXISTS tasks (
 id TEXT PRIMARY KEY NOT NULL,
 list_id TEXT NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
 name TEXT NOT NULL,
 description TEXT
);
```

### `0004_index_tasks.sql`

```sql
CREATE INDEX IF NOT EXISTS tasks_list_name_id_idx ON tasks(list_id, name, id);
```

A chave de tasks.list_id referencia lists.id e tem ON DELETE CASCADE. Nomes e identificadores são TEXT, mas os tipos no Rust são newtypes. O banco não aplica os limites de chars() dos nomes nem da descrição; os mapeadores list_row e task_row validam textos ao reconstruir entidades. Descrição ausente é NULL, e string vazia é TEXT vazio.

## Inicialização e repetição dos scripts

`open_database` executa os quatro scripts na ordem declarada nos `include_str!`. A numeração segue a construção do curso, começando pela tabela e pelo índice de listas e depois pela tabela e pelo índice de tarefas. `CREATE TABLE IF NOT EXISTS` e `CREATE INDEX IF NOT EXISTS` permitem reabrir a mesma base e preservar registros. O teste de base antiga começa com só a tabela lists; outro teste reabre uma base completa duas vezes e confere listas e tarefas.

A pasta se chama migrations, mas esta versão não mantém tabela de histórico, versão aplicada, rollback ou alteração incremental de colunas. Os scripts não migram automaticamente um esquema incompatível já existente. Uma falha durante a inicialização não é revertida por uma transação que englobe todos os scripts.

Use um arquivo de banco vazio para começar o projeto.

Na trilha didática, a aula 05 usa só tabela/índice de listas. A aula 10 completa os scripts e testa tarefas. Isso evita introduzir tabelas sem o domínio correspondente. Na versão concluída, os quatro arquivos são sempre carregados.

## Contratos e SQL por operação

| Operação | Resultado do contrato | O que o SQL faz |
| --- | --- | --- |
| ListRepository::save | Result<(), ListRepositoryError> | INSERT parametrizado |
| ListRepository::find_all | Vec<List> | ORDER BY name, id; LIMIT limit+1; OFFSET offset |
| ListRepository::find_by_id | Option<List> | SELECT pelo ID |
| ListRepository::update_name | UpdateListOutcome::{Updated, NotFound} | UPDATE pelo ID, preservando identidade |
| ListRepository::delete | DeleteListOutcome::{Deleted, NotFound} | DELETE pelo ID; FK executa cascata |
| TaskRepository::save | SaveTaskOutcome | INSERT SELECT condicionado à existência da lista |
| TaskRepository::find_by_list | Option<Vec<Task>> | Lista e página de tarefas num statement com LEFT JOIN |
| TaskRepository::update | Option<Task> | UPDATE RETURNING em transação |
| TaskRepository::delete | DeleteTaskOutcome::{Deleted, NotFound} | DELETE pelo ID |

A ausência de dados não é erro técnico. find_by_list precisa separar lista ausente de lista vazia mesmo com offset além do fim. Uma consulta somente a tasks não faria essa distinção.

As variantes `Updated`, `Deleted` e `NotFound` são resultados esperados em `Ok`; falhas técnicas continuam em `Err(ListRepositoryError)` ou `Err(TaskRepositoryError)`. O caso de uso de atualização de lista converte o resultado em `Option<List>`, pois também entrega a entidade atualizada. A atualização de tarefa já retorna `Option<Task>` e mantém esse contrato. O campo `has_more` continua booleano: ele descreve a existência de outra página, não o resultado de uma escrita.

## Gravação condicional

```sql
INSERT INTO tasks (id, list_id, name, description)
SELECT ?1, ?2, ?3, ?4
WHERE EXISTS (SELECT 1 FROM lists WHERE id = ?2)
```

Esse statement faz a verificação e a tentativa de inserção juntas. Zero linhas resulta em ListNotFound. Havendo lista, uma violação de chave primária continua sendo ConstraintViolation. Não convertemos toda violação de restrição em 404. A FK também impede inserções órfãs feitas por SQL direto quando a conexão foi configurada.

## Consulta de tarefas e snapshot

A consulta parte de lists e faz LEFT JOIN com uma subconsulta paginada de tasks. Se a lista existe mas não há itens para o offset, as colunas de tarefa são NULL; o adaptador retorna Some(Vec::new()). Se a lista não existe, não há linha e retorna None. A decisão é feita com o resultado de um único statement, sem janela entre uma consulta de existência e outra de tarefas.

Essa propriedade não garante consistência entre páginas obtidas em requisições diferentes. Inserções e exclusões entre duas chamadas podem deslocar offsets. Não implementamos paginação por cursor nesta aula.

## Índices e ordenação

Os índices lists_name_id_idx e tasks_list_name_id_idx acompanham os campos de filtragem/ordenação. Os testes `EXPLAIN QUERY PLAN` executam o mesmo SQL das listagens e procuram esses índices. O teste de listas também verifica que o banco entrega a ordenação pelo índice. Não se trata de um benchmark nem de uma garantia de latência para bases grandes.

Os nomes usam a ordenação do banco, sem configuração de comparação linguística. Os testes registram que Álgebra aparece depois de Zoologia na ordenação atualmente usada; não prometemos ordenação alfabética do português nem busca insensível a acentos.

## Conversão de valores e erros

ID tipado vira String por Display/to_string; nome vira &str por as_str. Uma descrição emprestada usa as_ref().map(...) para obter Option<&str>, sem retirar o valor da entidade. Na leitura, parse e TryFrom validam de novo. Um registro armazenado inválido produz Persistence; não vira uma entidade parcialmente válida.

Busy e BusySnapshot viram a categoria Busy, Constraint vira ConstraintViolation, os demais erros viram Persistence. As categorias são convertidas no HTTP em 503 ou 500. Os detalhes originais do driver são descartados de propósito nesta versão didática.
