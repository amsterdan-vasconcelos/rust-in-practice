# Arquitetura e mapa de arquivos

[Índice](README.md) · [Decisões](decisions.md) · [Fluxos](request-flows.md)

## Organização por feature e por responsabilidade

`task` reúne tudo que pertence à funcionalidade de tarefas. Dentro dela, as camadas têm papéis distintos:

| Camada | Conhece | Não importa na implementação atual |
| --- | --- | --- |
| `domain` | String, Option, Result e regras de Task | Axum, SQLite, Serde, serviços, repositórios |
| `app` | Task, TaskRepository, UUID e tipos de retorno | Axum, SQLite, DTOs HTTP e SQL |
| `infra` da feature | Casos de uso, contrato e adaptadores concretos | Regras novas que pertençam ao domínio |
| `infra` geral | Abertura do banco e esquema inicial | Escolhas de status HTTP ou regras de nome |
| `app` da raiz | Router e compartilhamento dos serviços | SQL das operações |
| `main` | Ordem de inicialização, endereço e execução do servidor | Implementação de cada operação |

O uso de UUID na aplicação é uma dependência de biblioteca auxiliar, não uma escolha de framework HTTP ou banco. Tokio é usado pela entrada do programa e pelos testes async; os casos de uso não importam o runtime.

Os adaptadores HTTP ficam em `infra/http/axum` e o repositório da feature em `infra/repositories/sqlite`. Um adaptador de outro framework pode chamar os mesmos casos de uso. Um repositório para outro banco pode implementar a mesma trait `TaskRepository`. A composição escolhe quais implementações a API usa. A abertura do banco e o esquema compartilhado ficam em `src/infra/database/sqlite`.

## Dependências no código

```mermaid
flowchart TD
    Main[main.rs] --> Root[app/router.rs]
    Main --> Open[infra/database/sqlite/connection.rs]
    Main --> Services[task/infra/services.rs]
    Root --> Routes[task/infra/http/axum/routes.rs]
    Routes --> Handler[Handlers HTTP]
    Handler --> Services
    Services --> Cases[task/app/usecases]
    Services --> Adapter[SqliteTaskRepository]
    Cases --> Port[TaskRepository]
    Cases --> Domain[Task e validacoes]
    Adapter --> Port
    Adapter --> SQL[Operacoes SQL]
    SQL --> Domain
```

A chamada em execução chega ao banco pela implementação concreta. A dependência do caso de uso, entretanto, é a trait declarada na aplicação. Isso permite usar um repositório em memória nos testes sem importar o adaptador SQLite.

## Mapa dos arquivos

Todos os caminhos são relativos à pasta `tasks-api`.

| Arquivo ou pasta | Responsabilidade |
| --- | --- |
| [Cargo.toml](../Cargo.toml) | Dependências e features usadas nesta etapa |
| [Cargo.lock](../Cargo.lock) | Versões resolvidas para reproduzir o executável |
| [main.rs](../src/main.rs) | Abre `tasks.db`, monta serviços, router e listener em `127.0.0.1:3000` |
| [app/mod.rs](../src/app/mod.rs) | Declara os módulos router e tests |
| [app/router.rs](../src/app/router.rs) | Une o router da feature e fornece `Arc<TaskServices>` |
| [app/tests/mod.rs](../src/app/tests/mod.rs) | Declara testes HTTP por operação e support |
| [app/tests/support.rs](../src/app/tests/support.rs) | Abre banco em memória, monta app, envia requisições das quatro operações e lê respostas |
| [features/task/domain/task.rs](../src/features/task/domain/task.rs) | Task, construtor, validação de nome/descrição e nove testes |
| [task_repository.rs](../src/features/task/app/interfaces/task_repository.rs) | Contrato independente de persistência concreta |
| [create_task.rs](../src/features/task/app/usecases/create_task.rs) | Gera ID, constrói a tarefa e salva |
| [list_tasks.rs](../src/features/task/app/usecases/list_tasks.rs) | Solicita a coleção ordenada ao repositório |
| [update_task.rs](../src/features/task/app/usecases/update_task.rs) | Valida a substituição e diferencia ausência de falha |
| [delete_task.rs](../src/features/task/app/usecases/delete_task.rs) | Solicita exclusão e devolve se houve tarefa afetada |
| [usecases/tests/](../src/features/task/app/usecases/tests/mod.rs) | Cenários separados por operação |
| [usecases/tests/support.rs](../src/features/task/app/usecases/tests/support.rs) | Repositório em memória com vetor compartilhado e indicadores de falha |
| [domain/tests.rs](../src/features/task/domain/tests.rs) | Confere as validações e a criação de tarefas |
| [services.rs](../src/features/task/infra/services.rs) | Monta os quatro casos de uso com repositórios concretos |
| [http/axum/routes.rs](../src/features/task/infra/http/axum/routes.rs) | Associa métodos/caminhos aos handlers |
| [http/axum/create_task.rs](../src/features/task/infra/http/axum/create_task.rs) | Request de criação, validação de entrada, chamada e 201 |
| [http/axum/list_tasks.rs](../src/features/task/infra/http/axum/list_tasks.rs) | Converte a coleção para JSON e responde 200 |
| [http/axum/update_task.rs](../src/features/task/infra/http/axum/update_task.rs) | Request de substituição, Path e conversão de None para 404 |
| [http/axum/delete_task.rs](../src/features/task/infra/http/axum/delete_task.rs) | Path, 204 sem corpo, 404 e 500 |
| [http/axum/task_response.rs](../src/features/task/infra/http/axum/task_response.rs) | DTO serializável e From<Task> |
| [repositories/sqlite/sqlite_task_repository.rs](../src/features/task/infra/repositories/sqlite/sqlite_task_repository.rs) | Guarda `SqlitePool` e implementa a trait delegando às operações |
| [repositories/sqlite/task_row.rs](../src/features/task/infra/repositories/sqlite/task_row.rs) | Modelo da tabela tasks e conversão para o domínio |
| [repositories/sqlite/save_task.rs](../src/features/task/infra/repositories/sqlite/save_task.rs) | INSERT com parâmetros para ID, nome e descrição |
| [repositories/sqlite/find_tasks.rs](../src/features/task/infra/repositories/sqlite/find_tasks.rs) | Consulta tipada com ordenação e reconstrução das entidades |
| [repositories/sqlite/update_task.rs](../src/features/task/infra/repositories/sqlite/update_task.rs) | UPDATE parametrizado; testes ficam em tests/updates.rs |
| [repositories/sqlite/delete_task.rs](../src/features/task/infra/repositories/sqlite/delete_task.rs) | DELETE parametrizado; testes ficam em tests/deletes.rs |
| [repositories/sqlite/tests/mod.rs](../src/features/task/infra/repositories/sqlite/tests/mod.rs) | Declara saves, queries, updates, deletes e support; 15 testes SQL |
| [infra/database/sqlite/connection.rs](../src/infra/database/sqlite/connection.rs) | Abre o banco e executa o SQL inicial |
| [infra/database/sqlite/schema.sql](../src/infra/database/sqlite/schema.sql) | Cria a única tabela |

## Três representações da tarefa

`CreateTaskRequest` e `UpdateTaskRequest` recebem JSON. `Task` é a entidade validada por convenção. `TaskResponse` representa a saída HTTP. Mesmo com campos parecidos, seus papéis não são iguais.

O domínio não deriva Serialize/Deserialize. A conversão da entidade para a resposta move seus campos. Essa separação permite mudar a representação HTTP sem obrigar a entidade a acompanhar o transporte.

## Montagem e compartilhamento

`TaskServices::new` cria um adaptador e entrega clones a create/list/update, movendo o último para delete. `SqlitePool::clone()` compartilha o pool e o banco.

No HTTP, Arc compartilha os serviços já montados. Ele resolve o compartilhamento da instância na borda; os casos de uso continuam guardando seus repositórios por valor. Não há blanket impl de TaskRepository para Arc, referências com lifetime no caso de uso, container de injeção ou registro dinâmico.

## Módulos e visibilidade

Pastas de módulo usam `mod.rs`, e arquivos folha podem declarar o conteúdo diretamente. A existência de uma pasta não a registra automaticamente: seu pai precisa declará-la com `mod`.

A API usa um executável, não uma biblioteca. `main.rs` declara `mod app; mod features; mod infra;`. Os módulos públicos internos ficam limitados pelos ancestrais. A montagem `services` e os componentes expostos da feature usam `pub` para simplificar a aula. Os imports internos de `crate` são agrupados num único `use` por escopo quando possível. Isso não é controle de usuário nem de acesso HTTP.

Não crie `src/app.rs` junto de `src/app/mod.rs` para o mesmo módulo. O mesmo vale para `app/tests.rs` e `app/tests/mod.rs`. Os testes SQL usam `features/task/infra/repositories/sqlite/tests/mod.rs`, com um arquivo por operação e support para preparação do banco.

## Limite da arquitetura nesta aula

A separação é por responsabilidades, não por uma pasta para cada conceito possível. Não há list, shared pagination, AppState global, config, startup complexo ou customizações HTTP. Quando uma nova feature exigir estado comum, a composição poderá evoluir; o contrato desta versão não exige essa mudança.
