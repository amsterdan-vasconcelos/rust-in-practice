# Fluxos de requisição

[Índice](README.md) · [HTTP](http-api.md) · [Persistência](persistence.md)

## Criar uma lista

1. Axum encontra POST /lists no router da feature.
2. ApiJson<CreateListRequest> usa Json para desserializar. IntoCommand chama ListName::try_from, aplicando trim e validação.
3. O handler recebe o ListName e chama state.lists.create.execute(name).
4. CreateList gera ListId e reúne os campos da entidade List. Chama ListRepository::save.
5. SqliteListRepository encaminha para save_list, que executa o INSERT parametrizado pelo pool.
6. A entidade volta ao handler. From<List> para ListResponse consome o nome e formata o ID.
7. A resposta é 201 com JSON. Uma entrada inválida é rejeitada antes da chamada de persistência.

## Criar uma tarefa

```mermaid
sequenceDiagram
    participant C as Cliente
    participant E as ApiJson e IntoCommand
    participant H as Handler
    participant U as CreateTask
    participant R as SqliteTaskRepository
    participant D as SQLite local
    C->>E: JSON com list_id, name e description
    E->>E: ListId, TaskName e TaskDescription
    E->>H: CreateTaskCommand
    H->>U: execute(command)
    U->>R: save(Task com TaskId novo)
    R->>D: INSERT SELECT WHERE EXISTS
    D-->>R: linhas inseridas ou erro
    R-->>U: Created / ListNotFound / Err
    U-->>H: Task / erro tipado
    H-->>C: 201 JSON / erro JSON
```

A aplicação não faz uma consulta separada para validar a existência da lista antes de salvar. O contrato SaveTaskOutcome dá ao adaptador a responsabilidade de decidir no momento da gravação. Zero linhas inseridas significa ListNotFound. Duplicidade e outras restrições do driver são erros técnicos; não viram automaticamente lista ausente.

## Listar e paginar

ApiPagination interpreta a query string, aplica os defaults e constrói Pagination. O caso de uso repassa esse valor ao repositório. O SQL busca limit + 1 linhas; Page::from_fetched decide has_more e trunca o vetor para o limite solicitado. PageResponse converte as entidades em DTOs e serializa items e pagination.

```text
GET ...?limit=2&offset=0
Banco: [A, B, C] → Page: items=[A, B], has_more=true
```

A linha C continua no banco. truncate só remove o elemento do vetor em memória. offset já foi aplicado pelo SQL, não é reaplicado em Page. A ordenação tem o ID como desempate; limites com offset não constituem um snapshot persistente entre requisições diferentes.

Para listas, o repositório devolve Vec<List>. Para tarefas, devolve Option<Vec<Task>>. O LEFT JOIN retorna uma linha com colunas de tarefa nulas para uma lista existente sem itens na página; o adaptador converte isso em Some(vec![]). Nenhuma linha para a lista significa None. ListTasks converte None em ListNotFound e o HTTP responde 404.

## Atualizar

PUT /lists/{id} usa ApiPath<ListId> e ApiJson para o nome. UpdateList chama update_name: `UpdateListOutcome::NotFound` vira `None` e, no handler, 404; `Updated` forma a lista atualizada. O nome é a única alteração.

PUT /tasks/{id} usa ApiPath<TaskId> e UpdateTaskCommand. A descrição é uma substituição: Some(texto), None por null, ou None por omissão. O repositório executa UPDATE ... RETURNING dentro de uma transação e reconstrói Task a partir da linha retornada. O vínculo list_id permanece no banco. A reconstrução da entidade acontece antes do commit. Se a linha retornada for inválida para o domínio, o rollback preserva os dados anteriores. Sem linha atualizada, o resultado é None e a resposta é 404.

## Excluir

DELETE /tasks/{id} apaga pelo ID; `DeleteTaskOutcome::NotFound` vira 404 e `Deleted` vira 204 sem JSON. A lista continua existindo. DELETE /lists/{id} usa `DeleteListOutcome::{Deleted, NotFound}` para distinguir 204 de 404; quando remove a lista, o banco aplica ON DELETE CASCADE às tarefas relacionadas. A cascata depende da chave estrangeira e de foreign_keys estar habilitado na conexão usada; por isso connect configura cada nova conexão.

Uma segunda exclusão do mesmo ID retorna 404. Não há mecanismo de soft delete nem restauração.

## Caminho dos erros

```text
Nome inválido → erro do domínio → From<...> para ApiError → 400 invalid_request
JSON inválido → JsonRejection → ApiError::InvalidJson → status nativo + invalid_json
Lista ausente ao criar tarefa → SaveTaskOutcome::ListNotFound → CreateTaskError → 404
Banco Busy/BusySnapshot → RepositoryError::Busy → 503 service_unavailable
Falha de leitura ou restrição inesperada → RepositoryError → 500 internal_error
```

From permite que ? atravesse essas conversões; ? sozinho não escolhe um status HTTP. As implementações From que conectam erro de negócio a HTTP ficam em infra/http da feature. As que conectam sqlx::Error aos erros de repositório ficam em infra/repositories/sqlite. Não há Box, #[source] nem impressão de causas originais nesses caminhos.
