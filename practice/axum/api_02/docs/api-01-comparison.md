# Diferenças entre API 01 e API 02

[Índice](README.md) · [Decisões](decisions.md) · [Trilha](course.json)

As versões são dois cursos independentes. O aluno constrói a API 01 do zero para entender o fluxo com strings e Axum nativo; depois constrói a API 02 do zero com mais invariantes e adaptadores. A API 02 concluída foi originada da antiga pasta api/, renomeada; ela não é a tentativa descartada de migrar um clone da API 01 por newtypes.

## Comparação do código e comportamento atuais

| Tema | API 01 | API 02 |
| --- | --- | --- |
| Pacote Cargo | tasks-api-01 | todo-api |
| Features | Apenas task | list e task |
| Entidade Task | String para ID/nome e Option<String> | TaskId, ListId, TaskName e Option<TaskDescription> |
| Validação | Funções que devolvem String/Result<String, String>; Task::new valida novamente | TryFrom nos newtypes; entidades reúnem valores já válidos |
| IDs recebidos em rotas | Path<String>, sem exigir UUID | ApiPath<Id>, convertendo por FromStr |
| ID de lista no POST de tarefa | Não existe | Obrigatório e precisa se referir a uma lista existente |
| Resultados das escritas | Enums de atualização/exclusão de tarefas | Enums de atualização/exclusão de listas e exclusão de tarefas; SaveTaskOutcome na criação; Option<Task> na atualização |
| Erros da aplicação | String | Enums/structs de erro com thiserror e categorias explícitas |
| Extração de JSON | Json nativo e validação manual no handler | ApiJson<T> usa Json e IntoCommand para entregar um comando validado |
| Campos JSON desconhecidos | Ignorados pelos DTOs atuais | Rejeitados por deny_unknown_fields |
| Erros HTTP | Tupla com status e texto simples; rejeições nativas | ApiError e JSON com code/message, inclusive nas rejeições dos adaptadores |
| Listagem de tarefas | GET /tasks, array direto | GET /lists/{id}/tasks, envelope paginado |
| Paginação | Não há | limit/offset; has_more por registro extra |
| Alteração da tarefa | Nome e descrição substituídos | Mesmo efeito; id e list_id preservados |
| Exclusão de lista | Não existe | Apaga tarefas relacionadas por FK em cascata |
| Estado HTTP | Arc<TaskServices> | AppState com Arc dos serviços das duas features |
| Banco padrão | tasks.db | todo.db |
| Esquema | Uma tabela tasks sem list_id | Duas tabelas relacionadas e índices de listagem |
| Abertura | Esquema único | Scripts idempotentes e foreign_keys por conexão |
| Testes atuais | 57 | 128 |
| Testes SQL | tests/mod.rs com saves, queries, updates, deletes e support | Mesma separação por operação nas duas features; também há testes de plano de consulta |
| Testes da aplicação | Blocos inline por caso de uso e fake compartilhado | list mantém blocos inline; task usa tests/mod.rs e arquivos por operação |
| Testes de infraestrutura global | Abertura do banco exercitada pelas integrações em memória | Testes próprios de extratores, erros, conexões, migração inicial e reabertura em disco |
| Dependência adicional | — | thiserror; as outras famílias de dependências já aparecem na API 01 |

O limite de TaskName continua 200 chars e o de TaskDescription continua 5000 chars. A nova regra de ListName limita a 100 chars. Trim de nomes e preservação de espaços na descrição são mantidos. None e Some("") continuam sendo valores distintos.

## Como interpretar as contagens

A [API 01](../../../../docs/api_01/testing.md) soma 9 testes de domínio, 15 da aplicação, 15 do Turso, 1 de serviços e 17 HTTP: **57**. A API 02 soma 13 de domínio, 30 da aplicação, 34 dos repositórios Turso, 2 de serviços, 1 local do HTTP da feature list, 34 do router composto, 6 dos adaptadores HTTP globais, 3 de abertura/conexões e 5 de paginação compartilhada: **128**.

Esses números contam funções de teste. Algumas executam vários casos em um loop; não representam a quantidade de requisições ou assertions. As duas APIs usam bancos isolados nos testes e preservam suas propostas didáticas: strings/Axum nativo na primeira e tipos/adaptadores na segunda.

## Exemplo de construção da entidade

Na API 01, o nome é uma string e precisa passar pela validação ao construir Task. Como os campos são públicos e primitivos, existe a possibilidade de montar a estrutura diretamente com dados que não passaram pelo construtor.

Na API 02, Task.name exige TaskName. O campo interno de TaskName é privado; outro módulo precisa chamar TryFrom. Publicar o campo tipado da entidade permite substituí-lo por outro valor válido, sem aceitar qualquer String. Isso muda a assinatura dos casos de uso desde sua primeira aula, evitando uma migração mecânica de consumidores já escritos.

## Exemplo de listagem

```text
API 01: GET /tasks → [{id, name, description}, ...]
API 02: GET /lists/{id}/tasks?limit=2&offset=0
        → {items: [...], pagination: {limit: 2, offset: 0, has_more: ...}}
```

Não troque só a URL de um cliente antigo: o formato da resposta mudou. A API 02 não oferece GET /tasks nem GET /tasks/{id}. Uma lista inexistente retorna 404; uma lista existente sem tarefas retorna uma página vazia.

## Como ensinar a diferença

1. Relembre o fluxo da API 01 sem alterar seus fontes.
2. Motive os novos tipos com a possibilidade de montar dados inválidos como strings.
3. Construa os newtypes antes dos primeiros casos de uso da API 02.
4. Teste a aplicação com fakes antes de escolher Turso.
5. Mostre o Json nativo já conhecido e, então, como ApiJson delega a ele e adiciona IntoCommand.
6. Compare erros em texto com o envelope JSON e discuta a categoria de falha que cada camada conhece.
7. Mostre a necessidade de lista vazia versus inexistente antes do SQL com LEFT JOIN.

Não anuncie que toda ampliação de código é uma melhoria universal. A API 01 tem menos conceitos simultâneos e continua sendo a primeira aula. A API 02 paga o custo de tipos e adaptadores para tornar explícitas mais regras e dar consistência às duas features.

## O que continua simples nas duas versões

Feature-based e domain/app/infra; Turso local sem conta; Axum com testes via router; pool interno do Toasty e configuração local. A evolução não inclui todos os mecanismos da referência. Confira [o escopo seguinte](reference-comparison.md) antes de preparar outra versão.
