# Executar, testar e manter

[Índice da documentação](README.md)

## Construir do zero

Em uma pasta de estudos fora do repositório de referência, crie um projeto Rust
novo para esta etapa.

```sh
cargo new database-performance --name todo-api --edition 2024
cd database-performance
```

Implemente as features e configure a infraestrutura no projeto novo. Consulte
o código deste repositório como referência de implementação.

Na primeira execução do servidor implementado, use um banco vazio e exclusivo
desta API. Indique um arquivo novo em `DATABASE_PATH`, como `todo.db` no
diretório recém-criado. O Turso cria o arquivo e aplica
[as migrations desta API](persistence.md#migrations) durante a inicialização.

## Executar a referência pronta

Execute os comandos abaixo dentro da pasta `practice/axum/database-performance/` deste repositório.
São necessários Rust/Cargo,
rustfmt e Clippy. Node/pnpm não são necessários para os testes Rust desta pasta.
O `package.json` oferece atalhos para os comandos Cargo. Verifique formato,
Clippy e testes com `pnpm run verify`. Exporte o contrato em `openapi.json`
com `pnpm run openapi`.

```sh
JWT_SECRET="$(openssl rand -hex 32)" cargo run --locked
```

O arquivo `.env` é opcional. O servidor exige `JWT_SECRET` no ambiente ou
no `.env`. Se precisar desse arquivo, copie `.env.example` apenas quando
não houver uma configuração local a preservar. Para manter logins entre
reinícios, configure o mesmo segredo no `.env` e execute `cargo run --locked`.
Por padrão, a API usa `127.0.0.1:8000` e `todo.db` no diretório de execução.
As migrations são aplicadas ao iniciar. Confira a API em outro terminal.

```sh
curl http://127.0.0.1:8000/health
curl http://127.0.0.1:8000/openapi.json
```

Cargo run não é um observador de arquivos: após editar o código, encerre com
Ctrl+C e execute novamente.

## Verificar esta API

```sh
cargo fmt --check
cargo test --all-targets
cargo clippy --all-targets -- -D warnings
```

O [inventário dos testes](testing.md) registra 269 testes normais e um benchmark
manual ignorado. Para listar ou filtrar:

```sh
cargo test --all-targets -- --list
cargo test features::task::app::usecases
cargo test --test startup
cargo test --test shutdown
```

Para compilar ou exportar OpenAPI sem iniciar o servidor:

```sh
cargo check
cargo build --release --locked
cargo run -- export-openapi openapi.json
```

Partindo da pasta rust-in-practice, use --manifest-path practice/axum/database-performance/Cargo.toml.
Essa opção escolhe o manifesto, sem mudar o diretório de execução nem o local
em que .env e caminhos relativos são interpretados. Para o uso habitual, prefira
entrar na pasta database-performance antes de executar o servidor.

## Configuração e diagnóstico

A referência de todas as variáveis, exemplos, hosts, CORS e prazos está no
[README operacional](../README.md). As entradas são `API_BIND_ADDRESS`,
`DATABASE_PATH`, `API_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `RUST_LOG` e
`JWT_SECRET`.

- `JWT_SECRET` é obrigatório e deve ter 64 caracteres hexadecimais. As demais
  variáveis usam os valores padrão quando ausentes. Um valor inválido impede a
  inicialização do servidor.
- Variáveis do processo têm prioridade sobre `.env`.
- `.env` é procurado no diretório de execução, sem busca pelos diretórios pais.
- O diretório pai do arquivo de banco deve existir.
- Falhas de inicialização exibem contexto e causas em stderr e saem com código `1`.

Se a porta estiver ocupada, pare o outro processo ou configure outro endereço.
Se receber `403 host_not_allowed`, confira `API_ALLOWED_HOSTS`; mudar CORS não
resolve esse erro. Se o navegador bloquear uma resposta, confira a origem em
`CORS_ALLOWED_ORIGINS`. Para `503`, o campo `code` distingue sobrecarga HTTP de
indisponibilidade do banco; use os logs para investigar a causa preservada.

Os limites de conexões, requisições, corpo, prazos e pool são constantes nos
módulos `config/server.rs`, `config/http.rs` e `config/database.rs`. Não há uma
variável de ambiente para cada constante. Alterá-las exige recompilar e revisar
os testes e os textos OpenAPI que descrevem os valores.

## Onde ficam os testes

| Local, a partir de `database-performance` | O que verifica |
| --- | --- |
| `src/features/*/domain/*.rs`, módulos `tests` | Newtypes, limites e normalização. |
| `src/features/list/app/usecases/*.rs`, módulos `tests` | Casos de uso de lista com repositório em memória e propagação de causas. |
| `src/features/task/app/usecases/tests/` | Casos de uso de tarefas isolados, com fake, ausência, paginação e falhas. |
| `src/features/*/infra/services.rs`, módulos `tests` | Montagem dos serviços e compartilhamento da base. |
| `src/features/*/infra/repositories/turso/tests/` | SQL real, reconstrução, exclusões, atualizações e planos de consulta. |
| `src/infra/database/turso/tests.rs` | Migrations do Toasty, integridade do esquema e bloqueios. |
| `src/infra/database/turso/pool_tests/` | Capacidade, reutilização, cancelamento e recuperação de conexões. |
| `src/app/tests/` | Router com banco real, sem abrir servidor TCP; CRUD, validação, OpenAPI e middlewares. |
| `src/config/tests/` e módulos HTTP locais | Parsing de configurações e detalhes dos componentes. |
| `tests/` | Binário em processo separado: startup, TCP, cabeçalhos, hosts e shutdown. |


Os testes do Router se dividem por assunto: `lists`, `tasks`, `pagination`,
`hosts`, `limits`, `cors`, `concurrency`, `deadlines`, `request_validation`,
`request_logs`, `availability` e `fallbacks`. Dentro dos assuntos maiores,
subarquivos separam criação, listagem, atualização, exclusão e schemas.

Os helpers ficam em `support.rs` ou `support/`. O fake de listas está em
`app/usecases/test_repository.rs`, habilitado somente em testes, e usa
`Mutex<Vec<List>>`. O banco de produção não usa esse fake. As tarefas têm também testes próprios de aplicação, sem banco, em
app/usecases/tests/. Os cenários SQL usam o adaptador diretamente, e as
verificações de colunas ficam nos testes da operação, não escondidas nas fixtures.

Os testes de processo usam `tempfile::TempDir` e bancos isolados. Nos testes
Unix, `nix` envia sinais tipados ao processo filho. Mantenha o diretório vivo
até encerrar o processo e fechar os recursos. Testes de configuração podem
fornecer valores explicitamente; evite alterar o ambiente global de um processo
com testes concorrentes.

Consulte o [inventário atualizado e os comandos Cargo desta cópia](testing.md).
Os scripts Node do monorepo de origem não fazem parte desta pasta `database-performance`. O benchmark Rust
continua explicitamente ignorado na suíte normal.

## Medir desempenho

O [experimento do banco](database-performance.md) está disponível como teste
Rust manual ignorado, executado em release com banco temporário. Ele imprime
JSON na saída padrão e mede operações seriais, sem tráfego HTTP.

Os scripts Node de carga HTTP e de geração de relatórios não estão nesta cópia.
O [guia de desempenho HTTP](performance.md) explica o que falta para essa medição.
Os comandos normais de teste não geram diretórios de relatórios de benchmark.

Compare release com release, usando os mesmos dados e parâmetros, sem outras
cargas pesadas. A implementação atual mantém logs síncronos em stderr; o código
não inclui relatório de medição que comprove uma vantagem dessa escolha.

## Como adicionar ou alterar uma operação

Siga a direção `domain -> app -> infra`:

1. **Domínio:** defina a entidade ou regra em um newtype; mantenha Axum e SQL fora.
2. **Contrato:** ajuste `app/interfaces/*_repository.rs` com os tipos necessários.
   Distinga ausência de recurso de falha com `Option` ou um enum de resultado
   descritivo, conforme a operação existente equivalente. Use `NotFound` para
   ausência esperada e `Err` para falhas técnicas.
3. **Caso de uso:** implemente a coordenação em `app/usecases/`, com `execute`
   associado ao tipo do caso de uso e dependência do trait do repositório.
4. **Persistência:** crie a operação SQL em arquivo próprio de `infra/repositories/turso/`,
   delegue pelo adaptador e use os conversores de linhas e erros da feature.
   Se necessário, acrescente o SQL em `toasty/migrations/` e registre a versão em `toasty/history.toml`.
5. **HTTP:** defina request, conversão `IntoCommand`, handler e resposta. Use
   `ApiJson`, `ApiPath` e paginação compartilhados para as entradas equivalentes.
6. **Composição:** monte o caso de uso em `infra/services.rs` e registre o handler
   no `infra/http/routes.rs` da feature. Uma nova feature também precisa ser
   declarada em `features/mod.rs` e unida em `AppState` e `app/router.rs`.
7. **Contrato e verificações:** documente a operação com utoipa, acrescente testes
   relevantes de regra, SQL e HTTP/OpenAPI e execute `cargo fmt --check`,
   `cargo test --all-targets` e `cargo clippy --all-targets -- -D warnings`.
8. **Documentação:** atualize regras, rotas, mapa e configuração afetados.

Antes de criar uma abstração compartilhada, procure uma operação equivalente na
outra feature. Prefira a mesma localização e convenção para responsabilidades
equivalentes. Extraia código comum quando ele representar a mesma regra; não
una arquivos apenas porque algumas linhas se parecem.

Os testes ficam no final dos arquivos ou em submódulos `tests`. Mantenha fixtures
e helpers separados da implementação principal. O
[mapa do código](code-map.md) ajuda a encontrar o lugar de cada mudança.
