# Persistência com Turso

[Índice](README.md) · [Esquema](../../practice/axum/api_01/src/infra/turso/schema.sql) · [Operações SQL](../../practice/axum/api_01/src/features/task/infra/turso/mod.rs)

## O banco desta versão

A infraestrutura registra os modelos e abre o driver do Turso pelo Toasty. O endereço é `turso:tasks.db` na aplicação e `turso::memory:` nos testes. Cada chamada que abre um banco em memória cria uma base isolada. Clonar o `toasty::Db` compartilha o mesmo pool e o mesmo banco. O motor roda no próprio processo.

O modelo [TaskRow](../../practice/axum/api_01/src/features/task/infra/turso/task_row.rs) representa a tabela. Ele usa `#[derive(toasty::Model)]` na infraestrutura. Os casos de uso continuam usando a entidade `Task` e o contrato `TaskRepository`.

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

`include_str!("schema.sql")` incorpora o SQL ao binário. Na abertura, `toasty::sql::statement` executa o `CREATE TABLE IF NOT EXISTS`. Cada API começa com sua própria base vazia.

## Escrita e leitura

`TaskRow::create()` gera o INSERT. A descrição ausente grava NULL, texto vazio grava uma string vazia e espaços são preservados. Na listagem, `TaskRow::all()` ordena pelo nome e depois pelo ID. Cada modelo volta ao domínio por `Task::new`, que aplica as regras de validação da entidade.

O adaptador usa SQL parametrizado via Toasty para UPDATE e DELETE. Cada operação recebe a quantidade de linhas afetadas pela instrução e a converte para a variante correspondente de `UpdateTaskOutcome` ou `DeleteTaskOutcome`. Uma falha técnica continua retornando `Err(String)`.

## Falhas

Na inicialização, `open_database` formata uma mensagem com o caminho do banco e o erro original. Nas operações do repositório, `map_err` converte os erros do driver em mensagens fixas. Não guarda Box, source, código específico do driver nem cadeia de causas. Um ID duplicado falha no INSERT, e o HTTP devolve a mensagem genérica de criação com 500. Não há tradução de conflito para 409 nem de banco ocupado para 503 nesta versão.

A escolha reduz conceitos para a primeira aula, mas limita diagnóstico e classificação. A evolução para erros tipados deve acontecer como uma mudança explícita em outra API, preservando o que os testes comprovam e definindo novos contratos quando os status mudarem.

## O que os testes de persistência comprovam

- Campos gravados podem ser lidos independentemente do adaptador.
- None, string vazia e texto formatado são preservados.
- Chave primária rejeita IDs duplicados.
- A consulta ordena os registros.
- UPDATE e DELETE preservam os registros de outros IDs.
- Ausência retorna a variante `NotFound` do enum da operação, enquanto uma tabela indisponível gera `Err`.

Os testes usam o motor real em memória. Eles não comprovam durabilidade/reabertura de arquivo, recuperação após queda, capacidade concorrente ou migração de esquema. Essas verificações não estão presentes nos 57 testes desta etapa.
