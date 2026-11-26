# Mapa do código

[Índice da documentação](README.md)

## Estrutura do projeto

```text
authentication-and-configuration/
├── Cargo.toml
├── Cargo.lock
├── .env.example
├── README.md
├── docs/
├── src/
└── tests/       # testes que executam o binário
```

A referência é uma crate binária com entrada em src/main.rs. O código veio de
um monorepo, mas esta pasta não contém os pacotes de frontend e os scripts Node
da origem. Execute os [comandos Cargo desta cópia](development.md) em authentication-and-configuration.
.env, bancos e target/ são artefatos locais; exemplos de configuração, migrations,
código e documentação fazem parte do projeto.

## Composição e configuração

| Arquivo | O que encontrar |
| --- | --- |
| [main.rs](../src/main.rs) | Chamada de startup, impressão das falhas e código de saída do processo. |
| [openapi.rs](../src/openapi.rs) | Exportação do contrato HTTP para arquivo, sem iniciar o servidor ou banco. |
| [startup/run.rs](../src/startup/run.rs) | Sequência de inicialização e execução; não contém handlers de CRUD. |
| [startup/error.rs](../src/startup/error.rs) | `StartupError`, contexto das falhas e apresentação da cadeia de causas. |
| [config/app_config.rs](../src/config/app_config.rs) | Composição de `AppConfig` a partir das entradas. |
| [config/environment.rs](../src/config/environment.rs) | Leitura das seis variáveis do processo com `std::env`, incluindo `JWT_SECRET`. |
| [config/dotenv.rs](../src/config/dotenv.rs) | Carregamento opcional do arquivo `.env`. |
| [config/server.rs](../src/config/server.rs) | Endereço, limite TCP e prazos de cabeçalhos e encerramento. |
| [config/http.rs](../src/config/http.rs) | Configuração HTTP, tamanho/prazo do corpo e limite de requisições. |
| [config/database.rs](../src/config/database.rs) | Caminho do banco, limite do pool e prazos de banco e pool. |
| [config/logging.rs](../src/config/logging.rs) | Construção e validação de `EnvFilter`. |
| [config/error.rs](../src/config/error.rs) | Erros de configuração com identificação da entrada problemática. |
| [app/mod.rs](../src/app/mod.rs) | Declara os módulos de composição e testes. |
| [app/router.rs](../src/app/router.rs) | União dos routers das features, OpenAPI, fallbacks e ordem dos middlewares. |
| [app_state.rs](../src/app_state.rs) | `AppState` compartilha `ListServices`, `TaskServices`, `UserServices` e `Sessions` com `Arc`. |

`src/app/router.rs` é a composição do servidor. Já a pasta `app/` dentro de uma feature
é a camada de casos de uso daquela feature. São responsabilidades diferentes.

## Estrutura de uma feature

```text
src/features/<feature>/
├── mod.rs
├── domain/
│   ├── mod.rs
│   ├── <entidade>.rs
│   └── <newtype>.rs
├── app/
│   ├── mod.rs
│   ├── interfaces/
│   │   └── <feature>_repository.rs
│   └── usecases/
│       └── <operacao>.rs
└── infra/
    ├── mod.rs
    ├── services.rs
    ├── http/
    │   ├── routes.rs
    │   ├── error.rs
    │   ├── <feature>_response.rs
    │   └── <operacao>.rs
    └── repositories/
        ├── mod.rs
        └── turso/
            ├── turso_<feature>_repository.rs
            ├── <feature>_row.rs
            ├── error.rs
            ├── <operacao_sql>.rs
            └── tests/
                ├── mod.rs
                ├── saves.rs
                ├── queries.rs
                ├── updates.rs
                ├── deletes.rs
                └── support.rs
```

| Camada | Responsabilidade | Evitar colocar aqui |
| --- | --- | --- |
| `domain` | Entidades, tipos válidos e regras de seus valores. | Status HTTP, queries e pool. |
| `app/interfaces` | Contratos exigidos pelos casos de uso e resultados de persistência. | Implementações Turso ou detalhes do Axum. |
| `app/usecases` | Decisões da operação, usando o contrato do repositório. | Parsing de JSON e montagem de respostas HTTP. |
| `infra/http` | Entrada/saída HTTP, conversão em comando, handler, erros e OpenAPI. | SQL ou cópia das regras de domínio. |
| `infra/repositories/turso` | Modelos de persistência, SQL, reconstrução de entidades e tradução dos erros do driver/pool. | Decidir o formato JSON de um erro. |
| `infra/services.rs` | Instanciar casos de uso com os repositórios concretos. | Regras de negócio. |

As dependências apontam para dentro: o adaptador implementa o contrato de `app`;
o caso de uso trabalha com esse contrato e com o domínio. A montagem concreta
fica em `infra/services.rs`. O parâmetro genérico `R: ListRepository` ou
`R: TaskRepository` permite usar o adaptador real ou um repositório de teste.

## Correspondência entre listas e tarefas

| Responsabilidade | Feature `list` | Feature `task` |
| --- | --- | --- |
| Entidade | `domain/list.rs` | `domain/task.rs` |
| ID e nome | `domain/list_id.rs`, `list_name.rs` | `domain/task_id.rs`, `task_name.rs` |
| Descrição | Não existe | `domain/task_description.rs` |
| Contrato | `app/interfaces/list_repository.rs` | `app/interfaces/task_repository.rs` |
| Criar | `app/usecases/create_list.rs` | `app/usecases/create_task.rs` |
| Listar | `app/usecases/list_lists.rs` | `app/usecases/list_tasks.rs` |
| Buscar por ID | `app/usecases/get_list.rs` | Não há operação de busca individual de tarefa. |
| Atualizar/excluir | `update_list.rs`, `delete_list.rs` nos use cases | `update_task.rs`, `delete_task.rs` nos use cases |
| Resposta HTTP | `infra/http/list_response.rs` | `infra/http/task_response.rs` |
| Adaptador | `infra/repositories/turso/turso_list_repository.rs` | `infra/repositories/turso/turso_task_repository.rs` |
| Reconstrução | `infra/repositories/turso/list_row.rs` | `infra/repositories/turso/task_row.rs` |
| SQL de criação | `infra/repositories/turso/save_list.rs` | `infra/repositories/turso/save_task.rs` |
| SQL de listagem | `infra/repositories/turso/find_lists.rs` | `infra/repositories/turso/find_tasks_by_list.rs` |
| SQL de busca individual | `infra/repositories/turso/find_list.rs` | Não existe |

Os arquivos de atualização e exclusão também ficam separados no adaptador. O
arquivo `turso_*_repository.rs` implementa o trait e delega cada operação ao
arquivo de SQL correspondente. Assim, a organização se repete sem concentrar
todas as consultas num arquivo grande.

A rota `/lists/{id}/tasks` pertence ao router da feature `task`, embora sua URL
comece com `/lists`. Procure pelo recurso retornado e pelo caso de uso, não apenas
pelo primeiro segmento da URL.

## Infraestrutura HTTP compartilhada

| Arquivo ou pasta em `src/infra/http/` | Responsabilidade |
| --- | --- |
| `json.rs` | `ApiJson` e `IntoCommand`: JSON seguido da conversão para tipos validados. |
| `path.rs` | `ApiPath`: parsing do ID do caminho pelo `FromStr` do newtype. |
| `pagination.rs` | Entrada `limit`/`offset` e conversão de `Page<T>` para resposta HTTP. |
| `error/api_error.rs` | Enum `ApiError`, usado pelos extractors e handlers. |
| `error/rejections.rs` | Conversões de rejeições do Axum e detecção de timeout na cadeia de causas. |
| `error/response.rs` | Status, código público, mensagem, JSON e logs dos erros. |
| `fallback.rs` | Respostas padronizadas para rota desconhecida e método não permitido. |
| `cors/config.rs` | Parsing das origens e construção de `CorsLayer`. |
| `hosts/` | Configuração da lista de hosts permitidos, parsing e validação de Host/authority. |
| `concurrency.rs` | As 32 vagas de requisições, compartilhadas por um semáforo. |
| `trace.rs` | Span de requisição, padrão de rota, status e duração. |
| `server/serve.rs` | Configuração do servidor, início do encerramento e prazo máximo para terminar. |
| `server/connections/limiter.rs` | Limite TCP e wrapper que mantém a permissão durante a vida do socket. |
| `server/error.rs` | Erros do servidor, incluindo esgotamento do prazo de shutdown. |

`src/infra/telemetry.rs` configura o subscriber; `src/infra/shutdown.rs` recebe
os sinais. Esses arquivos são infraestrutura de processo, não handlers HTTP.

## Banco e tipos compartilhados

| Caminho | Responsabilidade |
| --- | --- |
| `src/infra/database/turso/connection.rs` | Abre o banco, constrói o pool e aplica migrations. |
| `src/infra/database/turso/sql.rs` | Classificação de falhas de persistência. |
| `toasty/history.toml` | Registro dos arquivos de migration incorporados ao binário. |
| `toasty/migrations/0001_initial.sql` | Tabelas, chaves estrangeiras e índices da versão inicial. |
| `src/shared/pagination.rs` | `Pagination`, `Page<T>` e validação independente do transporte e do banco. |

O [guia de persistência](persistence.md) detalha esses mecanismos. O mapa dos
testes fica em [Executar e manter](development.md).

## Convenções de módulos Rust

Módulos com arquivos filhos ficam em uma pasta com `mod.rs`. Por exemplo,
`infra/http/error/mod.rs` declara `api_error`, `response` e `rejections` e
reexporta `ApiError` e `ErrorResponse`. A implementação fica nos arquivos
declarados, e o restante da API importa os itens pelo módulo `infra::http::error`.

Os itens antes declarados como `pub(crate)` agora usam `pub`, por convenção
compartilhada com as APIs didáticas. Isso não transforma campos privados em
públicos, nem representa uma rota pública ou permissão de acesso de um usuário.
Imports internos são agrupados em um único `use crate::{...};` por escopo quando
possível; imports da biblioteca padrão e de dependências mantêm suas origens. `#[cfg(test)]` inclui helpers apenas na
compilação de testes; testes locais ficam no final do arquivo ou em submódulos
`tests`, sem misturar implementação e fixtures.

## Organização dos testes nesta cópia

Os módulos de testes com subarquivos usam mod.rs: app/tests/, seus assuntos
maiores, config/tests/, tests de migrations/pool e os adaptadores de cada
feature. Os casos de uso de task têm tests/mod.rs, um arquivo por operação e
support.rs com o repositório em memória. Blocos pequenos de domínio e aplicação
de list continuam inline. Arquivos folha de testes não exigem uma pasta vazia.

Os [testes e seu inventário](testing.md) distinguem unidade, SQL real, router,
servidor TCP e processo.

## Feature de usuários

`src/features/user/domain/` contém `User`, `UserId`, `UserName`, `UserEmail`,
`UserPassword` e `UserPasswordHash`. Os campos internos dos newtypes são privados;
a senha é validada em `TryFrom<String>`, sem remover espaços. O hash é um valor
opaco não vazio, sem algoritmo criptográfico no domínio.

`app/interfaces/` declara `UserRepository`, `SaveUserOutcome` e `PasswordHasher`.
`app/usecases/sign_up.rs` coordena o cadastro com comando já validado.
`app/usecases/sign_in.rs` verifica as credenciais e devolve o `UserId`.
`app/usecases/tests/mod.rs` reúne os testes e `support.rs` guarda os fakes.
`infra/repositories/turso/` guarda e busca usuários. O adaptador Argon2 fica em
`infra/argon2_password_hasher/hasher.rs`, com os testes em `tests.rs`.
`infra/services.rs` compõe cadastro e login. `infra/http/` contém cadastro, login, renovação e logout.
`infra/jwt.rs` emite e valida tokens. `infra/sessions.rs` abre, renova, verifica e
encerra sessões. Cada JWT autenticado identifica uma sessão ativa no Turso. O middleware de
`src/infra/http/authentication.rs` fica no grupo protegido em `src/app/router.rs`.
