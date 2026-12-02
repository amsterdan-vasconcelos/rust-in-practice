# Fluxos das operações

[Índice](README.md) · [Contrato HTTP](http-api.md)

## Inicialização

1. `#[tokio::main]` fornece o runtime que executa o main async. Antes de abrir o banco, o `main` rejeita argumentos extras.
2. `open_database("tasks.db")` abre o banco relativo ao diretório de execução e cria a tabela se ela ainda não existir.
3. `TaskServices::new(database)` monta create/list/update/delete com o adaptador concreto.
4. `Arc::new(...)` fornece compartilhamento dos serviços ao HTTP.
5. `app::router::router(...)` reúne as rotas e chama `with_state`.
6. `TcpListener::bind("127.0.0.1:3000")` abre a porta.
7. `axum::serve` executa o servidor.

O `main` retorna `Result<(), String>`. Falhas ao abrir a porta ou executar o servidor incluem a mensagem do erro original. As falhas de conexão e de criação da tabela já chegam formatadas por `open_database`. O `println!` informa o endereço de execução.

## POST /tasks

```text
Json<CreateTaskRequest>
  → validate_name / validate_description no handler
  → TaskServices.create.execute(name, description)
  → UUID v4 convertido para String
  → Task::new aplica regras do domínio
  → TaskRepository::save(&task)
  → SqliteTaskRepository → save_task
  → nova conexão → INSERT parametrizado
  → entidade criada → TaskResponse::from(task)
  → 201 + Json<TaskResponse>
```

O ID nasce na aplicação. O cliente não escolhe o ID pelo DTO. Propriedades JSON extras seguem o comportamento padrão de Serde e são ignoradas: enviar um campo `id` extra não substitui o ID gerado.

JSON inválido é rejeitado por Json antes de o handler executar. JSON compatível, mas nome/descrição inválidos, produz 400 na validação HTTP. Essa validação é repetida por Task::new para proteger outras entradas. Depois dela, uma falha da aplicação é classificada como 500. A tarefa só é devolvida quando o salvamento termina com sucesso.

## GET /tasks

```text
State<Arc<TaskServices>>
  → services.list.execute()
  → TaskRepository::find_all()
  → SqliteTaskRepository → find_tasks
  → SELECT id, name, description ORDER BY name, id
  → rows.next() até None
  → Task::new para cada linha
  → Vec<Task> → Vec<TaskResponse>
  → 200 + array JSON
```

A coleção vazia é sucesso e produz `[]`. Não há limite/offset, envelope, has_more ou total. Valores persistidos que não possam ser lidos ou reconstruídos impedem a listagem e resultam em 500 genérico no HTTP. A consulta não modifica os registros.

## PUT /tasks/{id}

```text
Path<String> + Json<UpdateTaskRequest>
  → validação HTTP dos campos
  → services.update.execute(id, name, description)
  → Task::new com o ID recebido
  → TaskRepository::update(&task)
  → UPDATE tasks ... WHERE id = ?3
  → quantidade afetada → UpdateTaskOutcome
  → Updated: Some(task); NotFound: None
  → Some: 200 + JSON; None: 404
```

PUT substitui nome e descrição. A ausência de description não preserva o valor anterior: ela vira None e o UPDATE grava NULL. Nome omitido é erro de desserialização 422. Nome vazio é validação 400. Em ambos os casos, não se faz a alteração.

O caso de uso não busca o registro antes do UPDATE e não gera UUID. A própria contagem de linhas afetadas detecta ausência. O retorno contém os dados normalizados que foram enviados à atualização; não há segunda consulta de confirmação no caminho de produção. Os testes fazem leituras independentes para confirmar o estado.

Falha da execução SQL vira Err e 500. Zero linhas afetadas vira `Ok(UpdateTaskOutcome::NotFound)` e depois 404. Esses resultados não devem ser confundidos.

## DELETE /tasks/{id}

```text
Path<String>
  → services.delete.execute(id)
  → TaskRepository::delete(&id)
  → DELETE FROM tasks WHERE id = ?1
  → quantidade afetada → DeleteTaskOutcome
  → Deleted: 204 sem corpo
  → NotFound: 404 em texto
  → Err: 500 em texto
```

O handler não usa Json e não espera body. Devolver apenas StatusCode::NO_CONTENT produz o sucesso sem DTO. A segunda exclusão do mesmo ID encontra zero linhas e retorna 404. As demais tarefas são preservadas.

## Por que os erros atravessam as camadas desse jeito

| Situação | Contrato ou caso de uso | HTTP |
| --- | --- | --- |
| Nome/descrição inválidos | Task::new também devolve Err(String) | Validação prévia do handler devolve 400 |
| Não há tarefas | Ok(Vec::new()) | 200 com [] |
| Atualização sem ID correspondente | `Ok(UpdateTaskOutcome::NotFound)` no repositório, `Ok(None)` no caso de uso | 404 |
| Exclusão sem ID correspondente | `Ok(DeleteTaskOutcome::NotFound)` | 404 |
| Consulta/gravação falhou | Err(String) | 500 com mensagem fixa |
| Sintaxe/formato/Content-Type de JSON inválido | O caso de uso não é chamado | Rejeição nativa do Json |

Não há conversão global From<ErroDeAplicacao> para ApiError. O status é escolhido localmente pelos handlers com tipos já aceitos por IntoResponse.
