# API 01 e API de referência

[Índice](README.md) · [Decisões da API 01](decisions.md) · [Preparação da API 02](api-02.md)

Esta comparação usa a API 03 como referência arquitetural do aprendizado. A [trilha da API 02](../../practice/axum/api_02/docs/README.md) oferece uma etapa intermediária para aprender listas, newtypes e paginação.

## Comparação de escopo e modelo

| Tema | API 01 | Referência | Consequência para uma próxima aula |
| --- | --- | --- | --- |
| Features | Apenas `task` | `list`, `task` e `user` | Listas introduzem agrupamento. A feature de usuário introduz contas e propriedade das listas |
| Entidade Task | id/name em String, description em Option<String> | TaskId, TaskName, TaskDescription e ListId | Tipos mais específicos mudam construção e conversões |
| Regras do texto | Nome com trim até 200; descrição preservada até 5000 | Mesmas regras básicas em newtypes | É possível comparar a representação sem mudar a regra |
| Validade dos campos | Campos públicos; construtor por convenção | Newtypes limitam a construção de seus valores | Strings permitem situações que os tipos específicos podem impedir |
| IDs na URL | Path<String> | ApiPath com conversão para ID de domínio | Um texto inválido pode mudar de ausência 404 para validação 400 |
| Criação de tarefa | name e description opcional | Também exige list_id e verifica a lista | Vínculo adiciona um novo resultado de negócio |
| Consultar tarefas | GET /tasks, coleção completa | GET /lists/{id}/tasks, página da lista | Não é só mudar DTO; há mudança de contrato e SQL |

## Comparação de mecanismos

| Tema | API 01 | Referência |
| --- | --- | --- |
| Contratos/casos de uso | Genéricos sobre traits; erros String | Genéricos sobre traits; erros e resultados de negócio tipados |
| Entrada JSON | Json nativo; validação no handler e no construtor | ApiJson e IntoCommand; conversão validada durante extração |
| Campos desconhecidos | Comportamento padrão de Serde: ignorados | Requests com deny_unknown_fields |
| Erros HTTP | Texto e rejeições nativas | ApiError, code/message e conversões centralizadas |
| Causas de falhas | Mensagem original incluída nos erros de inicialização. Operações do repositório usam mensagens fixas | Erros preservados com source/Box em pontos da persistência |
| Listagem | Array completo, ORDER BY name/id | Paginação limit/offset, items/pagination e has_more |
| Estado HTTP | Arc<TaskServices> direto | AppState com serviços de listas, tarefas e usuários e o adaptador de sessões |
| Acesso aos dados | Tarefas compartilhadas entre clientes | Cadastro, login, renovação e logout. JWT e sessão restringem listas e tarefas ao dono |
| Montagem | TaskServices com repositórios concretos | Um grupo de serviços por feature |
| Conexões | `toasty::Db` com pool interno | Pool do Toasty com limite, prazos de empréstimo e recuperação após cancelamento |
| Esquema | Uma tabela, script inicial idempotente | Migrations versionadas, índices e chave estrangeira para listas |
| Exclusão de lista | Não existe | Cascata para tarefas |
| Processo/HTTP | main pequeno, servidor Axum direto | startup/config, middlewares e mecanismos de servidor |
| OpenAPI | Não existe | Utoipa e composição de documentação das rotas |

A API 01 lista as tarefas em `GET /tasks`. Na API 03, `GET /lists/{id}/tasks` lista as tarefas da lista indicada e exige a autenticação do dono.

## O que já é parecido e vale preservar

- Organização por feature com domain, app e infra.
- Trait de repositório definida na aplicação.
- Casos de uso genéricos e montagem concreta nos serviços da infraestrutura.
- SQL separado por operação e testes com o banco real em memória.
- DTOs HTTP separados da entidade.
- Nome com trim, descrição com formatação preservada e distinção entre ausência e string vazia.
- PUT que preserva identidade e substitui a descrição; DELETE com 204 vazio ou 404.

## Pontos de consulta na referência

- [Modelo de tarefa](../../practice/axum/api_03/src/features/task/domain/task.rs).
- [Contrato de persistência de tarefas](../../practice/axum/api_03/src/features/task/app/interfaces/task_repository.rs).
- [Criação com lista e resultados de negócio](../../practice/axum/api_03/src/features/task/app/usecases/create_task.rs).
- [ApiJson](../../practice/axum/api_03/src/infra/http/json.rs).
- [Paginação de domínio/aplicação](../../practice/axum/api_03/src/shared/pagination.rs).
- [Estado da aplicação](../../practice/axum/api_03/src/app_state.rs).
- [Guia de arquitetura da referência](../../practice/axum/api_03/docs/architecture.md).
- [Autenticação e autorização](../../practice/axum/api_03/docs/authentication.md).

Os testes da referência pertencem à referência. A API 01 só deve anunciar os 57 testes que realmente tem, e as próximas versões devem registrar seus próprios testes e limites.
