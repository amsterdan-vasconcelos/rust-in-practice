# Testes: estratégia, localização e inventário

[Índice](README.md) · [Reprodução](verification.md)

A base tem **128 funções de teste executadas pelo Cargo**. Esse número inclui casos parametrizados com loops; não é a quantidade de assertions, requisições ou combinações de entrada. O inventário abaixo vem de cargo test -- --list e coincide com baseline.json.

## Responsabilidade de cada camada

| Local | O que comprova | O que não substitui |
| --- | --- | --- |
| features/*/domain, inline | Newtypes, normalização, limites e UUIDs | HTTP ou SQL |
| features/*/app/usecases | Orquestração, ausência versus falha e paginação com fake | Compatibilidade com driver/schema reais |
| features/*/infra/repositories/sqlite/tests | SQL real, linhas e valores, mapeamento e restrições | Rede TCP, carga ou concorrência de produção |
| features/*/infra/services | Montagem concreta e compartilhamento da base | Todos os cenários de cada caso de uso |
| infra/http, inline | Conversão de extratores e formato de erros sem features | Router completo com autenticação/configuração inexistentes |
| app/tests | Rotas reais, extratores, serviços e SQLite em memória | Servidor em uma porta de rede |
| infra/database/sqlite/tests.rs | Base antiga, reabertura em disco e FK por conexão | Histórico de migrations para esquemas arbitrários |
| shared/pagination, inline | Defaults, limites, registro extra e truncate | Interpretação de query ou LIMIT/OFFSET no SQL |

## Organização e fixtures

Os módulos com subarquivos usam tests/mod.rs. app/tests separa lists, tasks, errors e pagination. Os casos de uso de task também usam arquivos por operação; os de list têm blocos inline pequenos e um test_repository compartilhado. Testes de domínio permanecem inline, próximos das regras que explicam.

support prepara dados necessários ao cenário, sem realizar escondido as verificações principais de outra operação. No SQLite de tarefas, saved_task grava por repositório e confere o pré-requisito Created; as verificações de colunas estão em saves.rs. A camada de aplicação não chama SQLite para comprovar sua regra. A camada SQL chama o adaptador diretamente, não precisa executar o caso de uso para toda fixture.

Fakes não são bancos completos. Eles implementam o contrato necessário aos casos de uso, guardam valores em memória e permitem simular Persistence. O fake de tarefas verifica unavailable em todos os métodos. A categoria de erro técnico não deve virar ausência de lista. Falhas de validação são exercitadas nos newtypes e nos extratores, pois os casos de uso recebem valores já validados.

## Cenários que merecem atenção

- Limites Unicode contam chars(), não bytes; nomes têm trim, descrições preservam espaços.
- Atualizar/excluir uma lista ou tarefa precisa preservar os outros registros. Os testes usam mais de um registro para detectar SQL sem WHERE.
- ListNotFound e Some(vec![]) são distintos, incluindo depois da exclusão e com offset além do fim.
- Descrição ausente, vazia, preenchida, removida por null e removida por omissão têm cenários próprios em suas camadas.
- Banco ocupado e falha interna têm formato JSON padronizado; a suíte testa as respostas 503 e 500 diretamente, sem fingir contenção real.
- A FK é exercitada em duas conexões e a cascata é observada em SQL e no fluxo HTTP.
- Os testes de arquivo usam diretórios temporários únicos e Drop para tentar limpeza mesmo em panic. Não dependem de todo.db do usuário.
- Os testes de plano consultam EXPLAIN QUERY PLAN com o SQL da operação; não duplicam uma versão simplificada da query só para passar.

## Como executar

```bash
cargo test
cargo test features::list
cargo test features::task
cargo test app::tests
cargo test infra::
cargo test shared::
cargo test -- --list
cargo clippy --all-targets -- -D warnings
```

Execute na raiz de lists-and-tasks. A partir da raiz do repositório, use `--manifest-path practice/axum/lists-and-tasks/Cargo.toml`. Falha de compilação e running 0 tests não equivalem a validar uma regra. Se aparecer bloqueio no diretório de build, confira outro processo Cargo ativo antes de abrir outra execução concorrente.

## Distribuição atual

| Grupo | Testes |
| --- | --- |
| Domínio de listas | 5 |
| Aplicação de listas | 15 |
| SQLite de listas | 12 |
| Serviços de listas | 1 |
| HTTP local da feature list | 1 |
| Domínio de tarefas | 8 |
| Aplicação de tarefas | 15 |
| SQLite de tarefas | 22 |
| Serviços de tarefas | 1 |
| HTTP composto em app | 34 |
| Adaptadores HTTP globais | 6 |
| Abertura e conexões do banco | 3 |
| Paginação sem frameworks | 5 |
| **Total** | **128** |

## Limites das provas atuais

Não há teste de TCP real, disputa concorrente entre requisições, benchmark, recuperação de queda no meio de commit, token/autenticação, arquivos corrompidos, migração de toda versão histórica ou shutdown controlado. Os cenários de lista excluída antes de gravar não são um teste determinístico de uma corrida concorrente. Nenhum teste autoriza prometer desempenho ou segurança de produção.

## Inventário completo por grupo

Os nomes abaixo são os identificadores que o Cargo apresenta. Use um prefixo para filtrar testes durante a aula.

### Domínio de listas — 5

```text
features::list::domain::list_id::tests::parses_and_formats_a_uuid_without_changing_its_identity
features::list::domain::list_id::tests::rejects_invalid_uuid
features::list::domain::list_name::tests::enforces_unicode_length_after_trimming
features::list::domain::list_name::tests::rejects_empty_and_whitespace_only_names
features::list::domain::list_name::tests::trims_name_and_preserves_internal_spaces
```

### Aplicação de listas — 15

```text
features::list::app::usecases::create_list::tests::creates_a_list_with_a_valid_name
features::list::app::usecases::create_list::tests::propagates_repository_failure
features::list::app::usecases::delete_list::tests::deletes_existing_list
features::list::app::usecases::delete_list::tests::propagates_repository_failure
features::list::app::usecases::delete_list::tests::returns_not_found_for_missing_id
features::list::app::usecases::get_list::tests::propagates_repository_failure
features::list::app::usecases::get_list::tests::returns_existing_list
features::list::app::usecases::get_list::tests::returns_none_for_missing_id
features::list::app::usecases::list_lists::tests::applies_offset_and_detects_next_page
features::list::app::usecases::list_lists::tests::propagates_repository_failure
features::list::app::usecases::list_lists::tests::returns_empty_when_no_lists_exist
features::list::app::usecases::list_lists::tests::returns_saved_lists
features::list::app::usecases::update_list::tests::propagates_repository_failure
features::list::app::usecases::update_list::tests::returns_none_for_missing_id
features::list::app::usecases::update_list::tests::updates_existing_list_name
```

### SQLite de listas — 12

```text
features::list::infra::repositories::sqlite::tests::deletes::delete_returns_not_found_for_missing_id
features::list::infra::repositories::sqlite::tests::deletes::deletes_existing_list
features::list::infra::repositories::sqlite::tests::queries::finds_list_by_id
features::list::infra::repositories::sqlite::tests::queries::finds_saved_lists
features::list::infra::repositories::sqlite::tests::queries::rejects_invalid_data_from_database
features::list::infra::repositories::sqlite::tests::queries::returns_empty_when_no_lists_exist
features::list::infra::repositories::sqlite::tests::queries::returns_none_for_missing_id
features::list::infra::repositories::sqlite::tests::query_plans::listing_uses_its_composite_index
features::list::infra::repositories::sqlite::tests::saves::rejects_a_duplicate_list_id
features::list::infra::repositories::sqlite::tests::saves::saves_a_list_in_sqlite
features::list::infra::repositories::sqlite::tests::updates::update_returns_not_found_for_missing_id
features::list::infra::repositories::sqlite::tests::updates::updates_list_name
```

### Serviços de listas — 1

```text
features::list::infra::services::tests::creates_and_persists_a_list_through_services
```

### HTTP local da feature list — 1

```text
features::list::infra::http::create_list::tests::validates_list_name_during_extraction
```

### Domínio de tarefas — 8

```text
features::task::domain::task_description::tests::accepts_empty_and_whitespace_only_descriptions
features::task::domain::task_description::tests::enforces_unicode_length_without_trimming
features::task::domain::task_description::tests::preserves_description_formatting
features::task::domain::task_id::tests::parses_and_formats_a_uuid_without_changing_its_identity
features::task::domain::task_id::tests::rejects_invalid_uuid
features::task::domain::task_name::tests::enforces_unicode_length_after_trimming
features::task::domain::task_name::tests::rejects_empty_and_whitespace_only_names
features::task::domain::task_name::tests::trims_name_and_preserves_internal_spaces
```

### Aplicação de tarefas — 15

```text
features::task::app::usecases::tests::create_task::creates_and_saves_task_with_description
features::task::app::usecases::tests::create_task::creates_task_without_description
features::task::app::usecases::tests::create_task::missing_list_is_a_business_error_without_saving
features::task::app::usecases::tests::create_task::persistence_failure_is_not_reported_as_missing_list
features::task::app::usecases::tests::delete_task::deletes_only_requested_task_and_repeating_returns_not_found
features::task::app::usecases::tests::delete_task::missing_task_returns_not_found_without_changing_others
features::task::app::usecases::tests::delete_task::propagates_repository_failure_without_deleting
features::task::app::usecases::tests::list_tasks::applies_offset_and_detects_next_page
features::task::app::usecases::tests::list_tasks::existing_list_without_tasks_returns_empty_page
features::task::app::usecases::tests::list_tasks::missing_list_is_a_business_error
features::task::app::usecases::tests::list_tasks::persistence_failure_is_not_reported_as_missing_list
features::task::app::usecases::tests::update_task::missing_task_returns_none_without_inserting
features::task::app::usecases::tests::update_task::propagates_repository_failure_without_changing_task
features::task::app::usecases::tests::update_task::removes_previous_description
features::task::app::usecases::tests::update_task::updates_only_requested_task_and_preserves_identity
```

### SQLite de tarefas — 22

```text
features::task::infra::repositories::sqlite::tests::deletes::deletes_only_requested_task_and_keeps_list
features::task::infra::repositories::sqlite::tests::deletes::deleting_list_cascades_to_tasks
features::task::infra::repositories::sqlite::tests::deletes::missing_task_returns_not_found
features::task::infra::repositories::sqlite::tests::queries::deleted_list_returns_none_instead_of_empty_tasks
features::task::infra::repositories::sqlite::tests::queries::excludes_tasks_from_other_lists
features::task::infra::repositories::sqlite::tests::queries::existing_list_without_tasks_returns_empty
features::task::infra::repositories::sqlite::tests::queries::missing_list_returns_none
features::task::infra::repositories::sqlite::tests::queries::reads_absent_description
features::task::infra::repositories::sqlite::tests::queries::reads_all_tasks_in_name_order
features::task::infra::repositories::sqlite::tests::queries::reads_description
features::task::infra::repositories::sqlite::tests::queries::rejects_stored_description_above_domain_limit
features::task::infra::repositories::sqlite::tests::query_plans::listing_uses_its_composite_index
features::task::infra::repositories::sqlite::tests::saves::creating_task_after_list_deletion_returns_list_not_found
features::task::infra::repositories::sqlite::tests::saves::foreign_key_still_rejects_direct_insert_without_list
features::task::infra::repositories::sqlite::tests::saves::save_reports_missing_list_without_inserting_task
features::task::infra::repositories::sqlite::tests::saves::saves_task_with_description
features::task::infra::repositories::sqlite::tests::saves::saves_task_without_description
features::task::infra::repositories::sqlite::tests::saves::saving_duplicate_task_remains_a_constraint_error
features::task::infra::repositories::sqlite::tests::updates::missing_task_returns_none
features::task::infra::repositories::sqlite::tests::updates::removes_description
features::task::infra::repositories::sqlite::tests::updates::rolls_back_update_when_the_returned_task_is_invalid
features::task::infra::repositories::sqlite::tests::updates::updates_name_and_description
```

### Serviços de tarefas — 1

```text
features::task::infra::services::tests::create_and_list_services_share_the_same_database
```

### HTTP composto em app — 34

```text
app::tests::errors::unknown_route_returns_json_not_found
app::tests::errors::unsupported_method_returns_json_error_and_allowed_methods
app::tests::lists::creation::creates_and_persists_list_with_trimmed_name_and_uuid
app::tests::lists::creation::invalid_requests_return_json_errors_without_creating_lists
app::tests::lists::deletes::deletes_list_and_returns_not_found_afterwards
app::tests::lists::deletes::deleting_list_removes_tasks_and_preserves_other_lists
app::tests::lists::listing::rejects_invalid_list_id
app::tests::lists::listing::returns_created_list_by_id
app::tests::lists::listing::returns_empty_when_no_lists_exist
app::tests::lists::updates::updates_list_and_exposes_updated_name_in_listing
app::tests::pagination::pages::defaults_and_maximum_limit_bound_responses
app::tests::pagination::pages::empty_pages_are_distinguished_from_missing_lists
app::tests::pagination::pages::paginates_both_collections_in_name_and_id_order
app::tests::pagination::validation::rejects_invalid_queries_with_json_errors_before_handlers
app::tests::tasks::creation::creates_task_with_description
app::tests::tasks::creation::creates_task_without_description
app::tests::tasks::creation::rejects_deleted_list
app::tests::tasks::creation::rejects_empty_name
app::tests::tasks::creation::rejects_invalid_list_id
app::tests::tasks::creation::rejects_missing_list
app::tests::tasks::deletes::deletes_only_requested_task_and_keeps_list
app::tests::tasks::deletes::rejects_invalid_id
app::tests::tasks::deletes::returns_not_found_for_missing_task
app::tests::tasks::listing::rejects_invalid_list_id
app::tests::tasks::listing::returns_empty_for_existing_list_without_tasks
app::tests::tasks::listing::returns_not_found_for_missing_list
app::tests::tasks::listing::returns_tasks_only_from_requested_list
app::tests::tasks::updates::null_removes_description
app::tests::tasks::updates::omitted_description_removes_previous_value
app::tests::tasks::updates::rejects_empty_name_without_changing_task
app::tests::tasks::updates::rejects_invalid_task_id
app::tests::tasks::updates::rejects_misspelled_description_without_changing_task
app::tests::tasks::updates::returns_not_found_for_missing_task
app::tests::tasks::updates::updates_name_and_description
```

### Adaptadores HTTP globais — 6

```text
infra::http::error::tests::errors_use_expected_status_code_message_and_json_content_type
infra::http::json::tests::preserves_command_validation_error
infra::http::json::tests::preserves_json_rejection_statuses
infra::http::json::tests::returns_converted_command_from_valid_json
infra::http::path::tests::converts_route_parameter_to_requested_type
infra::http::path::tests::invalid_value_or_encoding_returns_json_bad_request
```

### Abertura e conexões do banco — 3

```text
infra::database::sqlite::tests::each_connection_rejects_tasks_without_an_existing_list
infra::database::sqlite::tests::initializes_legacy_database_without_losing_existing_lists
infra::database::sqlite::tests::reopening_database_preserves_lists_and_tasks
```

### Paginação sem frameworks — 5

```text
shared::pagination::tests::accepts_boundary_limits_and_preserves_maximum_offset
shared::pagination::tests::defaults_to_fifty_items_starting_at_zero
shared::pagination::tests::empty_partial_and_exact_pages_have_no_next_page
shared::pagination::tests::extra_record_marks_next_page_and_is_removed_from_items
shared::pagination::tests::rejects_limits_outside_supported_range
```
