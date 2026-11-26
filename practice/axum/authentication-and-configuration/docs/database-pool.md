# Pool de conexões do Toasty com Turso

A API abre o driver oficial do Turso em um `toasty::Db` e compartilha esse
valor entre os serviços de listas, tarefas e autenticação. Clonar o `Db`
compartilha o mesmo pool. A inicialização aplica as migrations antes de abrir
o servidor HTTP.

## Limites

Os valores ficam em [config/database.rs](../src/config/database.rs).

| Configuração | Valor |
| --- | --- |
| Conexões máximas | 5 |
| Espera por vaga | 2 segundos |
| Criação de uma conexão | 2 segundos |
| Espera por bloqueio do banco (`busy_timeout`) | 2 segundos |

A espera por vaga e a espera por bloqueio do banco acontecem em etapas
diferentes. Uma requisição que excede o prazo do pool ou encontra o banco
ocupado recebe `503 service_unavailable`. As 32 vagas para requisições HTTP
formam um limite separado.

## Empréstimo e transações

`connect(&db)` empresta uma conexão com `Db::connection()` e aplica
`PRAGMA foreign_keys = ON` e `PRAGMA busy_timeout` nesse empréstimo. Isso
mantém as constraints e o `ON DELETE CASCADE` em todas as conexões usadas
pela aplicação.

Consultas tipadas e SQL explícito usam essa mesma conexão. Quando uma operação
precisa de várias instruções atômicas, ela abre uma `Transaction` e executa as
instruções dentro desse escopo. `commit().await` confirma a transação. Se o
escopo terminar sem commit, o Toasty agenda o rollback antes de voltar a
processar operações na conexão.

O Toasty registra as migrations em `__toasty_migrations` e aplica cada versão
em uma transação. Veja os detalhes e os casos
cobertos nos [testes de persistência](persistence.md).

## Código e testes

| Arquivo | Responsabilidade |
| --- | --- |
| [turso/connection.rs](../src/infra/database/turso/connection.rs) | Configura o pool, aplica migrations e prepara cada conexão emprestada. |
| [sql.rs](../src/infra/database/turso/sql.rs) | Classifica falhas vindas do pool e do driver Turso. |
| [turso/pool_tests/](../src/infra/database/turso/pool_tests) | Verifica limite, timeout, reutilização, integridade referencial e recuperação após cancelamento. |

Execute a partir de `authentication-and-configuration/`.

```sh
cargo fmt --check
cargo test --all-targets
cargo clippy --all-targets -- -D warnings
```
