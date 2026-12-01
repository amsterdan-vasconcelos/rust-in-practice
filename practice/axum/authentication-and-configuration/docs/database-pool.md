# Pool de conexões do SQLx com SQLite

A API abre um `SqlitePool` e compartilha esse valor com listas, tarefas e
autenticação. Clonar o pool mantém um handle para o mesmo conjunto de conexões.
As migrations são aplicadas antes de abrir o servidor HTTP.

## Limites

Os valores ficam em [config/database.rs](../src/config/database.rs).

| Configuração | Valor |
| --- | --- |
| Conexões máximas para banco em arquivo | 5 |
| Conexões para `:memory:` | 1 |
| Aquisição de conexão (`acquire_timeout`) | 2 segundos |
| Espera por bloqueio de escrita (`busy_timeout`) | 2 segundos |

O prazo de aquisição inclui esperar por uma vaga e abrir ou validar uma conexão
quando necessário. A espera por bloqueio acontece durante a execução no SQLite.
Esgotar a aquisição ou encontrar o banco ocupado pode resultar em
`503 service_unavailable`. O limite de 32 requisições HTTP é independente.

## Conexões e transações

`SqliteConnectOptions` habilita chaves estrangeiras e configura o
`busy_timeout` ao abrir cada conexão. O banco em arquivo usa WAL, que permite
leituras enquanto outra conexão está escrevendo. A API ainda respeita o limite
de um escritor ativo por vez. Mantenha o arquivo em um disco local acessível
pelo mesmo host. O SQLite embarcado no `Cargo.lock` inclui a correção de
integridade para WAL. [Documentação do WAL no SQLite](https://www.sqlite.org/wal.html#the_wal_reset_bug)

Em `:memory:`, o esquema e os dados pertencem à conexão. O pool usa uma conexão
e desativa a reciclagem por ociosidade e tempo de vida. Os testes que precisam
de múltiplas conexões ou disputas de escrita usam arquivos temporários separados.

Uma consulta simples pode usar o pool diretamente. Para operações atômicas,
`begin()` empresta uma conexão até o fim da transação. `begin_with("BEGIN IMMEDIATE")`
reserva a capacidade de escrita logo no início, como nas operações que
abrem ou renovam uma sessão. `commit().await` confirma a transação. Quando a
transação sai do escopo sem commit, o SQLx inicia o rollback. [Pool do SQLx](https://docs.rs/sqlx/0.9.1/sqlx/struct.Pool.html)

## Código e testes

| Arquivo | Responsabilidade |
| --- | --- |
| [connection.rs](../src/infra/database/sqlite/connection.rs) | Configura as conexões, abre o pool e aplica as migrations. |
| [legacy_schema.rs](../src/infra/database/sqlite/legacy_schema.rs) | Confere a estrutura de um banco existente antes de iniciar o histórico SQLx. |
| [sql.rs](../src/infra/database/sqlite/sql.rs) | Classifica erros do pool, bloqueios e violações de constraints. |
| [pool_tests/](../src/infra/database/sqlite/pool_tests) | Verifica capacidade, timeout, reutilização, integridade referencial e recuperação após cancelamento. |

Na raiz da API, execute `cargo test --all-targets --locked`. O
[guia de persistência](persistence.md) explica o esquema e a adoção de um
banco existente.
