# Estratégia e inventário de testes

[Índice](README.md) · [Reprodução das aulas](verification.md)

## Executar

Dentro de tasks-api:

```bash
cargo fmt --check
cargo test
cargo clippy --all-targets -- -D warnings
cargo test -- --list
```

A base final tem **57 testes**. Alguns testes usam tabelas com várias entradas; a quantidade de cenários/assertions é maior. Clippy inclui testes com --all-targets, mas não os executa. Para filtrar:

```bash
cargo test features::task::domain
cargo test features::task::app::usecases
cargo test features::task::infra::repositories::sqlite
cargo test features::task::infra::services
cargo test app::tests
```

## Distribuição

| Grupo | Testes |
| --- | --- |
| Domínio | 9 |
| Aplicação | 15 |
| SQLite | 15 |
| Serviços | 1 |
| HTTP | 17 |
| **Total** | **57** |

## Domínio

Os nove testes em `domain/tests.rs` verificam trim, espaços internos, chars() com Unicode, ausência/vazio da descrição e Task::new chamando as validações. São testes de funções simples, sem runtime ou banco. Esta versão mantém campos String e não faz validação de UUID recebido; os IDs curtos das fixtures são válidos para seu contrato atual.

## Aplicação

Os testes da aplicação ficam em `usecases/tests/`, com um arquivo por operação. `support.rs` contém o `InMemoryTaskRepository`. Um `Arc<Mutex<Vec<Task>>>` permite que o caso de uso e o teste compartilhem o vetor, e os indicadores de falha simulam problemas de gravação, leitura, atualização ou exclusão.

As verificações incluem os efeitos observáveis: criação inválida não salva, atualização inválida e falha de persistência não mudam o registro, tarefa ausente não é inserida e exclusão preserva outras tarefas. A atualização tem cenários separados para uma nova descrição e a remoção do valor anterior; ambos conferem que a segunda tarefa não mudou. Esses testes continuam recebendo strings e validando na aplicação, como exige esta primeira aula.

## SQLite

Os 15 testes SQL ficam em features/task/infra/repositories/sqlite/tests/, declarados por mod.rs:

- saves.rs: descrição preenchida, ausente, vazia e ID duplicado.
- queries.rs: vazio, ordenação por nome/ID, falha de consulta e rejeição de campos inválidos armazenados.
- updates.rs: descrição nova, remoção da descrição, repetição do PUT, preservação de outra tarefa, ausência e falha. São quatro funções de teste; os efeitos relacionados são conferidos nos cenários correspondentes.
- deletes.rs: exclusão seletiva/repetida, ausência e falha.
- support.rs: somente abertura de banco em memória; não contém cenários de teste.

Cada cenário usa um Database :memory: próprio. Dados inválidos e DROP TABLE são preparados apenas nesses bancos isolados; nunca em tasks.db do usuário. A leitura passa por Task::new e rejeita nome vazio/descrição acima do limite. Os testes de SQL chamam o repositório diretamente. O teste de serviços verifica separadamente a montagem concreta.

## HTTP

`app/tests` mantém arquivos por operação, declarados em `mod.rs`. Criação e atualização têm arquivos separados para cenários de sucesso e de erro. support centraliza o router com banco em memória, o construtor de Request, a leitura de texto/JSON, a contagem de linhas e a criação de dados usados como preparação. Os helpers específicos de PUT/DELETE só definem método/caminho e delegam o envio ao helper comum.

Os handlers continuam usando Json e Path nativos do Axum. O helper json_body é exclusivo dos testes: confere Content-Type e lê a resposta; não é ApiJson nem um novo extrator da aplicação. Erros permanecem texto simples e são lidos por text_body.

POST verifica UUID gerado, normalização, persistência, validação, rejeições nativas e que campos desconhecidos são ignorados pelo DTO atual. GET verifica array, ordenação e vazio. PUT observa os dados persistidos e a tarefa que deve ser preservada, além de omissão/null, validação e falha. DELETE verifica 204 sem corpo, exclusão seletiva, repetição, ausência e falha.

O router é chamado por Tower::oneshot, sem rede TCP, porta 3000 ou execução do main.

## Crescimento por aula

| Aula | Testes |
| --- | --- |
| 00-project | 0 |
| 01-domain | 9 |
| 02-repository-contract | 9 |
| 03-create-usecase | 13 |
| 04-sqlite | 17 |
| 05-services | 18 |
| 06-http-create | 24 |
| 07-list | 34 |
| 08-update | 48 |
| 09-delete | 57 |
| 10-quality | 57 |

## Limites da evidência

A suíte verifica alguns dados armazenados inválidos, sem cobrir toda corrupção possível ou reparação de banco. Não comprova rede real, todas as rejeições do Axum, concorrência, durabilidade em disco, reabertura ou migração de esquema. A inicialização do banco é exercitada pelos testes SQL, serviços e HTTP, mas não existe um teste de ciclo de vida em arquivo nesta aula.

Os blocos das aulas e o baseline acompanham a revisão para preservar a reprodução do curso.

## Inventário dos 57 testes

### Domínio — 9

```text
features::task::domain::tests::accepts_absent_and_empty_descriptions
features::task::domain::tests::counts_name_characters_instead_of_bytes
features::task::domain::tests::creates_task_with_validated_fields
features::task::domain::tests::enforces_description_length_without_trimming
features::task::domain::tests::preserves_description_formatting
features::task::domain::tests::rejects_empty_and_whitespace_only_names
features::task::domain::tests::rejects_task_with_description_above_limit
features::task::domain::tests::rejects_task_with_invalid_name
features::task::domain::tests::trims_name_and_preserves_internal_spaces
```

### Aplicação — 15

```text
features::task::app::usecases::tests::create_task::creates_and_saves_a_valid_task
features::task::app::usecases::tests::create_task::rejects_invalid_description_without_saving
features::task::app::usecases::tests::create_task::rejects_invalid_name_without_saving
features::task::app::usecases::tests::create_task::returns_repository_failure
features::task::app::usecases::tests::delete_task::deletes_only_requested_task
features::task::app::usecases::tests::delete_task::missing_task_returns_not_found_without_changing_others
features::task::app::usecases::tests::delete_task::returns_repository_failure
features::task::app::usecases::tests::list_tasks::returns_empty_when_no_tasks_exist
features::task::app::usecases::tests::list_tasks::returns_repository_failure
features::task::app::usecases::tests::list_tasks::returns_saved_tasks
features::task::app::usecases::tests::update_task::invalid_fields_leave_task_unchanged
features::task::app::usecases::tests::update_task::removes_previous_description
features::task::app::usecases::tests::update_task::returns_none_without_inserting_missing_task
features::task::app::usecases::tests::update_task::returns_repository_failure
features::task::app::usecases::tests::update_task::updates_only_requested_task_and_preserves_identity
```

### SQLite — 15

```text
features::task::infra::repositories::sqlite::tests::deletes::deletes_only_requested_task
features::task::infra::repositories::sqlite::tests::deletes::missing_task_returns_not_found
features::task::infra::repositories::sqlite::tests::deletes::returns_delete_failure
features::task::infra::repositories::sqlite::tests::queries::lists_tasks_in_name_and_id_order
features::task::infra::repositories::sqlite::tests::queries::rejects_invalid_fields_stored_in_database
features::task::infra::repositories::sqlite::tests::queries::returns_empty_when_no_tasks_exist
features::task::infra::repositories::sqlite::tests::queries::returns_query_failure
features::task::infra::repositories::sqlite::tests::saves::rejects_duplicate_id
features::task::infra::repositories::sqlite::tests::saves::saves_task_with_description
features::task::infra::repositories::sqlite::tests::saves::saves_task_with_empty_description
features::task::infra::repositories::sqlite::tests::saves::saves_task_without_description
features::task::infra::repositories::sqlite::tests::updates::missing_task_returns_not_found_without_inserting
features::task::infra::repositories::sqlite::tests::updates::removes_previous_description
features::task::infra::repositories::sqlite::tests::updates::returns_update_failure
features::task::infra::repositories::sqlite::tests::updates::updates_only_requested_task_and_supports_repeated_put
```

### Serviços — 1

```text
features::task::infra::services::tests::creates_and_persists_task_through_services
```

### HTTP — 17

```text
app::tests::create_task::accepts_absent_description
app::tests::create_task::creates_and_persists_task
app::tests::create_task::native_json_ignores_unknown_fields
app::tests::create_task_errors::persistence_failure_returns_internal_server_error
app::tests::create_task_errors::rejects_invalid_fields_without_saving
app::tests::create_task_errors::uses_native_json_rejections
app::tests::delete_task::deletes_only_requested_task_and_returns_empty_body
app::tests::delete_task::missing_task_returns_not_found
app::tests::delete_task::persistence_failure_returns_internal_server_error
app::tests::list_tasks::listing_failure_returns_internal_server_error
app::tests::list_tasks::lists_created_tasks
app::tests::list_tasks::lists_empty_collection
app::tests::update_task::absent_or_null_description_removes_previous_value
app::tests::update_task_errors::missing_task_returns_not_found
app::tests::update_task_errors::persistence_failure_returns_internal_server_error
app::tests::update_task_errors::rejects_invalid_requests_without_changing_task
app::tests::update_task::updates_task_and_preserves_id
```

