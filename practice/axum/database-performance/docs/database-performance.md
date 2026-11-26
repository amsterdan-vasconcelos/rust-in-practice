# Custo das conexões e da preparação SQL

Este experimento mede componentes do acesso ao Turso local antes de decidir se
vale reutilizar conexões e preparar consultas com cache. O benchmark mede o pool
do Toasty usado em produção e chamadas isoladas do driver Turso. A medição HTTP
tem um guia próprio.

## Executar manualmente

Dentro de `database-performance/`:

```sh
cargo test --release --locked --bin todo-api infra::turso::database::benchmark::measure::measure_database_costs -- --ignored --exact --nocapture --test-threads=1
```

O atalho `pnpm run bench:db` executa o mesmo comando.

O filtro completo e `--exact` selecionam somente esse caso; `--ignored` inclui
o benchmark que a suíte normal ignora. `--release` é obrigatório: o próprio
teste recusa o perfil debug. `--nocapture` exibe o resultado. A primeira
compilação pode levar alguns minutos. `cargo test --all-targets` continua
executando a suíte normal e ignorando a medição completa.

## Ambiente e casos

O migrador do Toasty aplica o esquema inicial em um banco temporário em
arquivo. A preparação usa SQL parametrizado do Toasty para criar um usuário
com 100 listas e 200 tarefas na primeira lista, com descrições de 256 caracteres. O banco do
projeto e seu `.env` não são usados. O diretório temporário é removido ao final,
inclusive quando o teste retorna erro; encerramento abrupto pode impedir a limpeza.

São 23 casos com sete repetições de 1.000 amostras por caso. Cada repetição tem
100 operações de aquecimento. A ordem dos casos é rotacionada e invertida para
reduzir o favorecimento de uma posição fixa. As etapas são cronometradas com
`Instant`; a preparação dos dados e a geração do relatório ficam fora da medição.

| Caso | Trecho cronometrado |
| --- | --- |
| `timer_overhead` | Consultar o cronômetro e calcular o tempo decorrido. |
| `connection_create` | Criar uma conexão com `database.connect()`. |
| `busy_timeout` | Configurar o timeout numa conexão nova já criada. |
| `foreign_keys` | Preparar e executar `PRAGMA foreign_keys = ON` numa conexão nova. |
| `connection_configured` | Criar e configurar pelo driver Turso. |
| `connection_lifecycle` | Criar, configurar e descartar a conexão. |
| `pool_checkout_return` | Adquirir, configurar e devolver uma conexão pelo pool aquecido do Toasty. |

Os demais casos medem consultas SQL de paginação. Os casos `read_pooled`
executam `toasty::sql::query` na conexão emprestada pelo pool da aplicação.
Os casos nativos usam o driver Turso para isolar o custo de abrir conexões,
preparar statements e usar cache. Ambos executam as mesmas consultas de
paginação dos repositórios de listas e tarefas.

Para cada consulta, medimos:

- `prepare_fresh`: preparação comum em conexão nova, já configurada;
- `prepare_reused`: preparação comum em conexão reutilizada;
- `cached_miss`: primeira chamada de `prepare_cached()` em conexão nova;
- `cached_hit`: chamada com cache aquecido em conexão reutilizada;
- `read_fresh`: criar, configurar, consultar, consumir a página e descartar;
- `read_reused`: consultar e consumir a página numa conexão reutilizada;
- `read_cached`: consultar com `prepare_cached()` e consumir a página numa
  conexão reutilizada, com cache aquecido;
- `read_pooled`: adquirir a conexão pelo pool do Toasty, aplicar os PRAGMAs
  usados em produção, executar a consulta com o cache do driver e devolver a
  conexão depois de consumir a página.

As leituras consomem e conferem 51 linhas, como a busca de `limit + 1` para uma
página de 50 registros. Os casos com Toasty montam a query e seus binds antes
de iniciar o cronômetro. Os casos nativos montam os valores dos parâmetros
antes de iniciar a medição.
A medição termina no resultado SQL.

Nos componentes isolados, criação prévia e descarte dos recursos ficam fora do
tempo medido. O descarte faz parte de `connection_lifecycle` e `read_fresh`.
Os casos `pool_checkout_return` e `read_pooled` incluem aquisição, verificação
e devolução pelo pool. Seu tamanho, prazos e implementação são registrados no
JSON. O pool é
criado antes do aquecimento, usa as configurações de produção e permanece
aberto por repetição. Como a execução é serial, uma conexão é suficiente nesses
casos; não há disputa pelas outras vagas.
Casos que usam conexões novas não mantêm uma conexão auxiliar aberta. Casos de
reuso mantêm uma conexão por repetição, inclusive durante o aquecimento.

## Resultados e interpretação

O teste imprime uma linha `DATABASE_BENCHMARK_JSON={...}` na saída padrão.
O JSON contém perfil, runtime, concorrência, iterações, repetições, aquecimento,
dataset, configuração do pool, caminho do executável, SQL e medições por caso
e repetição. Cada medição contém `mean_us`, `p50_us`, `p95_us`, `p99_us` e
as amostras brutas em `samples_ns`.

Não há script nesta cópia para gerar `summary.md`, agregar medianas, registrar
versões/hashes da máquina ou criar diretórios de relatórios automaticamente.
Guarde a saída e registre o ambiente separadamente se for comparar execuções.

Os campos com sufixo `_us` são **microssegundos por operação**; 1.000 µs equivalem
a 1 ms. Os percentis pertencem a cada repetição, sem agregação entre elas.
O custo do cronômetro não é subtraído; valores próximos dele têm baixa precisão
relativa. Não some as médias dos componentes para estimar uma requisição.

O runtime Tokio usa uma thread, sem concorrência e sem tráfego HTTP. Não há
escritas durante a medição, disputa por conexões, bloqueios de escritores ou cache
de disco deliberadamente frio. O experimento mede o pool real em uso serial,
incluindo aquisição, verificação e devolução, mas não o custo da fila sob
concorrência. A carga HTTP simultânea exigiria um experimento separado; os scripts da
origem não estão nesta cópia, conforme o [guia HTTP](performance.md).
Os resultados não descrevem o futuro banco remoto.

O reuso também pode preservar caches internos de dados. A diferença entre
`read_fresh` e `read_reused` não representa somente o custo de `connect()`;
compare os componentes isolados e a operação completa separadamente.

Evite compilações, testes e outras cargas pesadas durante a execução. Para
investigar variação entre execuções, repita o comando e preserve sua saída e a configuração usada.

## Código do experimento

`src/infra/turso/database/benchmark/` contém a coordenação em `measure.rs`, os casos
em `cases.rs` e a preparação e limpeza do banco em `fixtures.rs`.
Os scripts Node que organizavam relatórios no monorepo de origem não estão
nesta pasta. O comando Cargo acima executa diretamente a implementação Rust.
