# Persistência com SQLite

[Índice](README.md) · [Esquema](../src/infra/database/sqlite/schema.sql) · [Operações SQL](../src/features/task/infra/repositories/sqlite/mod.rs)

## O banco desta versão

O SQLx abre o SQLite dentro do processo. A aplicação usa o arquivo `tasks.db`, e cada teste que passa `:memory:` recebe um banco separado. O pool mantém uma conexão disponível. Isso permite compartilhar o banco em memória entre chamadas, pois fechar essa conexão descartaria seus dados.

O [TaskRow](../src/features/task/infra/repositories/sqlite/task_row.rs) usa `#[derive(sqlx::FromRow)]` para decodificar as colunas retornadas pelo SQLite. O método `into_task` passa os valores por `Task::new`, que aplica as regras do domínio. Os casos de uso trabalham com a entidade `Task` e o contrato `TaskRepository`.

## Esquema

```sql
CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    description TEXT
);
```

| Campo | Representação | Regra garantida pelo banco |
| --- | --- | --- |
| id | TEXT | Não nulo e único por chave primária |
| name | TEXT | Não nulo |
| description | TEXT ou NULL | Pode representar ausência |

O esquema não exige formato UUID, nome não vazio, tamanho máximo ou trim. Essas regras pertencem ao domínio. A API gera UUIDs na criação, mas o banco também aceita IDs textuais usados nas fixtures dos testes, como `task-1`.

`include_str!("schema.sql")` incorpora o SQL ao binário. Na abertura, `sqlx::query` executa o `CREATE TABLE IF NOT EXISTS`. Se o arquivo já contiver a tabela, o comando preserva as tarefas gravadas.

## Escrita e leitura

O INSERT associa os valores de ID, nome e descrição aos parâmetros `?1`, `?2` e `?3` com `.bind()`. Uma descrição `None` grava `NULL`. Uma string vazia grava texto vazio, e os espaços são preservados.

Na listagem, `ORDER BY name ASC, id ASC` ordena pelo nome e usa o ID para desempatar. `query_as` decodifica as linhas em `TaskRow`, e o repositório converte cada uma para `Task`.

O UPDATE e o DELETE também usam parâmetros. O SQLx informa quantas linhas a instrução afetou em `rows_affected()`. Zero produz `NotFound`. Uma linha indica `Updated` ou `Deleted`, conforme a operação.

## Falhas

Na inicialização, `open_database` formata uma mensagem com o caminho do banco e o erro original. Nas operações do repositório, `map_err` converte os erros do driver em mensagens fixas. Não guarda Box, source, código específico do driver nem cadeia de causas. Um ID duplicado falha no INSERT, e o HTTP devolve a mensagem genérica de criação com 500. Não há tradução de conflito para 409 nem de banco ocupado para 503 nesta versão.

A escolha reduz conceitos para a primeira aula, mas limita diagnóstico e classificação.

## O que os testes de persistência comprovam

- Campos gravados podem ser lidos independentemente do adaptador.
- None, string vazia e texto formatado são preservados.
- Chave primária rejeita IDs duplicados.
- A consulta ordena os registros.
- UPDATE e DELETE preservam os registros de outros IDs.
- Ausência retorna a variante `NotFound` do enum da operação, enquanto uma tabela indisponível gera `Err`.

Os testes usam o motor real em memória. Eles não comprovam durabilidade/reabertura de arquivo, recuperação após queda, capacidade concorrente ou migração de esquema. Essas verificações não estão presentes nos 57 testes desta etapa.
