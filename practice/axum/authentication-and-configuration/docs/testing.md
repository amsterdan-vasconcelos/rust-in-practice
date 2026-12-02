# Testes da API 03

[Índice](README.md) · [Mapa do código](code-map.md) · [Manutenção](development.md)

A suíte executa **275 testes** em Unix. São 259 testes do binário e 16 testes que
executam a API em um processo separado.

Os testes de aplicação de usuários usam fakes para cadastro e login. Há testes
separados de SQLite e Argon2. Os testes de router usam o fluxo HTTP para verificar
JWT, isolamento por conta, renovação e revogação. Os testes TCP que precisam de autenticação
cadastram um usuário e obtêm seu token pelo login.

## Executar na pasta authentication-and-configuration

```bash
cargo fmt --check
cargo test --all-targets
cargo clippy --all-targets -- -D warnings
cargo test --all-targets -- --list
```

Os testes usam bases isoladas, arquivos temporários e portas locais efêmeras.
Os testes de processo/TCP precisam poder abrir conexões locais. Cenários de
sinais e de variáveis de ambiente com bytes inválidos usam cfg(unix).
Não conclua que uma suíte em outro sistema executou todos esses mesmos cenários.

## Organização e responsabilidade

| Local | O que comprova |
| --- | --- |
| features/*/domain, inline | Newtypes, normalização, limites e UUIDs |
| features/list/app/usecases/tests/mod.rs | Decisões de negócio e falhas com fake |
| features/task/app/usecases/tests/mod.rs | Criação, listagem, atualização e exclusão sem SQLite |
| features/user/app/usecases/tests/mod.rs | Cadastro e login com repositório e hasher falsos |
| features/*/infra/repositories/sqlite/tests/mod.rs | SQL real, mapeamento, isolamento, restrições e planos |
| features/*/infra/services, inline | Montagem concreta dos serviços |
| app/tests/mod.rs | Rotas/middlewares, validação, OpenAPI e estado persistido |
| app/tests/authentication.rs | Proteção de rotas, validação dos tokens e segurança no OpenAPI |
| app/tests/ownership.rs | Isolamento de leitura, paginação e escrita entre duas contas |
| app/tests/refresh.rs | Renovação sem senha, rotação concorrente, prazo da sessão e contrato HTTP |
| app/tests/signout.rs | Revogação persistente da sessão, com outro login da mesma conta ainda válido |
| app/tests/tasks/schemas.rs | Schemas e operações OpenAPI de tarefas |
| config/tests/mod.rs | Valores de configuração e erros de entrada |
| infra/database/sqlite/tests.rs | Esquema inicial, reabertura, constraints e bloqueios |
| infra/database/sqlite/pool_tests/mod.rs | Capacidade, reutilização, cancelamento e recuperação |
| infra/http e shared | Políticas e mecanismos em seus próprios módulos |
| tests/ | Inicialização, TCP real, hosts, prazo de cabeçalhos, shutdown e exportação |

Quando há uma pasta de subtestes, seu ponto de entrada é mod.rs. Um arquivo
folha como infra/database/sqlite/tests.rs continua válido sem uma pasta vazia.
Os testes de banco usam o mesmo migrador e esquema que o startup da aplicação.

## Regras para manter a suíte

- Separe a prova da aplicação da prova do adaptador: testes de aplicação usam
  fake, testes SQL chamam o repositório, e serviços verificam a montagem.
- support prepara dados e confere pré-requisitos. As assertions de colunas de
  uma gravação ficam em saves.rs, não no helper reutilizado por consultas.
- Os fakes verificam falhas em todos os métodos que simulam indisponibilidade.
  Os casos de uso preservam tanto a categoria quanto o tipo da causa original.
- Compare as variantes `Updated`, `Deleted` e `NotFound` nas escritas.
  Ausência é um resultado esperado em `Ok`; erros técnicos continuam em `Err`,
  preservando categoria e causa. `has_more` e predicados técnicos seguem booleanos.
- Use mais de um registro para detectar UPDATE/DELETE sem WHERE. Confira a
  tarefa/lista que deve continuar intacta, além do registro alvo.
- Verifique status antes de interpretar o JSON. Schemas OpenAPI ficam nos
  arquivos schemas, separados dos cenários CRUD.
- Não relaxe prazos nem remova assertions dos testes de concorrência para
  contornar falhas. Pool e limite HTTP são provas diferentes, com recursos e
  escopos próprios.
- Preserve os helpers de processo que encerram o servidor e liberam sockets e
  diretórios temporários; não altere ambiente global em testes concorrentes.

## Limites

A suíte exercita processos, TCP, limites e cancelamentos de forma controlada.
Ela não prova desempenho de produção, todas as corridas possíveis, recuperação
de toda corrupção de banco, todos os sistemas operacionais ou todos os cenários
de queda do processo. Os testes com `EXPLAIN QUERY PLAN` verificam se as
consultas usam os índices esperados.

## Distribuição executável

| Grupo | Testes normais |
| --- | --- |
| Domínio | 28 |
| Aplicação de listas | 15 |
| Aplicação de tarefas | 16 |
| Aplicação de usuários | 9 |
| Argon2 | 5 |
| Adaptadores SQL | 43 |
| Serviços | 4 |
| HTTP local da feature | 1 |
| Router composto | 103 |
| Configuração | 8 |
| Infraestrutura HTTP | 11 |
| Banco, pool e migrations | 14 |
| Paginação compartilhada | 2 |
| Processo/TCP/exportação | 16 |
| **Total aprovado** | **275** |

## Inventário por módulo

### Domínio

```text
features::list::domain::list_id::tests::parses_and_formats_a_uuid_without_changing_its_identity
features::list::domain::list_id::tests::rejects_invalid_uuid
features::list::domain::list_name::tests::enforces_unicode_length_after_trimming
features::list::domain::list_name::tests::rejects_empty_and_whitespace_only_names
features::list::domain::list_name::tests::trims_name_and_preserves_internal_spaces
features::task::domain::task_description::tests::accepts_empty_and_whitespace_only_descriptions
features::task::domain::task_description::tests::enforces_unicode_length_without_trimming
features::task::domain::task_description::tests::preserves_description_formatting
features::task::domain::task_id::tests::parses_and_formats_a_uuid_without_changing_its_identity
features::task::domain::task_id::tests::rejects_invalid_uuid
features::task::domain::task_name::tests::enforces_unicode_length_after_trimming
features::task::domain::task_name::tests::rejects_empty_and_whitespace_only_names
features::task::domain::task_name::tests::trims_name_and_preserves_internal_spaces
```

### Domínio de usuários

```text
features::user::domain::user_email::tests::enforces_length_after_trimming
features::user::domain::user_email::tests::rejects_empty_and_whitespace_only_emails
features::user::domain::user_email::tests::rejects_invalid_email_format
features::user::domain::user_email::tests::trims_and_normalizes_email_to_lowercase
features::user::domain::user_id::tests::parses_and_formats_a_uuid_without_changing_its_identity
features::user::domain::user_id::tests::rejects_invalid_uuid
features::user::domain::user_name::tests::enforces_unicode_length_after_trimming
features::user::domain::user_name::tests::rejects_empty_and_whitespace_only_names
features::user::domain::user_name::tests::trims_name_and_preserves_internal_spaces
features::user::domain::user_password::tests::accepts_boundaries_counting_unicode_characters
features::user::domain::user_password::tests::preserves_spaces_and_unicode_without_normalizing
features::user::domain::user_password::tests::rejects_passwords_above_maximum
features::user::domain::user_password::tests::rejects_passwords_below_minimum
features::user::domain::user_password_hash::tests::preserves_encoded_value_without_generating_a_hash
features::user::domain::user_password_hash::tests::rejects_empty_and_whitespace_only_values
```

### Aplicação de usuários

```text
features::user::app::usecases::tests::sign_in::preserves_repository_failure
features::user::app::usecases::tests::sign_in::preserves_verification_failure
features::user::app::usecases::tests::sign_in::rejects_unknown_email
features::user::app::usecases::tests::sign_in::rejects_wrong_password
features::user::app::usecases::tests::sign_in::returns_user_id_for_valid_credentials
features::user::app::usecases::tests::sign_up::creates_user_saving_hash_and_preserving_password_spaces
features::user::app::usecases::tests::sign_up::duplicate_email_preserves_existing_user
features::user::app::usecases::tests::sign_up::hashing_failure_does_not_save_user_and_preserves_source
features::user::app::usecases::tests::sign_up::repository_failure_is_not_reported_as_duplicate_email
```

### Repositório de usuários

```text
features::user::infra::repositories::sqlite::tests::queries::finds_user_by_normalized_email_with_hash
features::user::infra::repositories::sqlite::tests::queries::missing_email_returns_none
features::user::infra::repositories::sqlite::tests::queries::query_failure_is_not_reported_as_missing_user
features::user::infra::repositories::sqlite::tests::queries::rejects_invalid_stored_fields_preserving_their_causes
features::user::infra::repositories::sqlite::tests::saves::duplicate_email_does_not_replace_existing_user
features::user::infra::repositories::sqlite::tests::saves::duplicate_id_is_a_constraint_error_not_duplicate_email
features::user::infra::repositories::sqlite::tests::saves::save_failure_preserves_original_cause
features::user::infra::repositories::sqlite::tests::saves::saves_all_user_columns
```

### Argon2

```text
features::user::infra::argon2_password_hasher::tests::fallback_hash_uses_same_argon2_parameters_and_is_verifiable
features::user::infra::argon2_password_hasher::tests::generates_a_fresh_salt_each_time
features::user::infra::argon2_password_hasher::tests::generates_argon2id_hash_and_verifies_original_password
features::user::infra::argon2_password_hasher::tests::reports_invalid_stored_hash_as_verification_error
features::user::infra::argon2_password_hasher::tests::reports_mismatch_for_different_password
```

### Aplicação de listas

```text
features::list::app::usecases::tests::create_list::creates_a_list_with_a_valid_name
features::list::app::usecases::tests::create_list::propagates_repository_failure_with_original_source
features::list::app::usecases::tests::delete_list::deletes_existing_list
features::list::app::usecases::tests::delete_list::propagates_repository_failure_with_original_source
features::list::app::usecases::tests::delete_list::returns_not_found_for_missing_id
features::list::app::usecases::tests::get_list::propagates_repository_failure_with_original_source
features::list::app::usecases::tests::get_list::returns_existing_list
features::list::app::usecases::tests::get_list::returns_none_for_missing_id
features::list::app::usecases::tests::list_lists::applies_offset_and_detects_next_page
features::list::app::usecases::tests::list_lists::propagates_repository_failure_with_original_source
features::list::app::usecases::tests::list_lists::returns_empty_when_no_lists_exist
features::list::app::usecases::tests::list_lists::returns_saved_lists
features::list::app::usecases::tests::update_list::propagates_repository_failure_with_original_source
features::list::app::usecases::tests::update_list::returns_none_for_missing_id
features::list::app::usecases::tests::update_list::updates_existing_list_name
```

### Aplicação de tarefas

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
features::task::app::usecases::tests::update_task::keeps_previous_description_when_requested
features::task::app::usecases::tests::update_task::missing_task_returns_none_without_inserting
features::task::app::usecases::tests::update_task::propagates_repository_failure_without_changing_task
features::task::app::usecases::tests::update_task::removes_previous_description
features::task::app::usecases::tests::update_task::updates_only_requested_task_and_preserves_identity
```

### Adaptadores SQL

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
features::task::infra::repositories::sqlite::tests::updates::keeps_previous_description_when_requested
features::task::infra::repositories::sqlite::tests::updates::missing_task_returns_none
features::task::infra::repositories::sqlite::tests::updates::removes_description
features::task::infra::repositories::sqlite::tests::updates::rolls_back_update_when_the_task_cannot_be_reconstructed
features::task::infra::repositories::sqlite::tests::updates::updates_name_and_description
```

### Serviços

```text
features::list::infra::services::tests::creates_and_persists_a_list_through_services
features::task::infra::services::tests::create_and_list_services_share_the_same_database
features::user::infra::services::tests::creates_user_and_persists_a_verifiable_hash
features::user::infra::services::tests::signs_in_with_the_password_saved_by_sign_up
```

### HTTP local da feature

```text
features::list::infra::http::create_list::tests::validates_list_name_during_extraction
```

### Router composto

```text
app::tests::authentication::all_protected_operations_require_a_token
app::tests::authentication::openapi_requires_bearer_only_on_protected_operations
app::tests::authentication::rejects_invalid_expired_and_untrusted_tokens
app::tests::authentication::signin_token_can_create_a_list_and_a_task
app::tests::availability::all_database_operations_document_503
app::tests::availability::busy_list_write_returns_503_and_recovers_after_lock_release
app::tests::availability::busy_task_write_returns_503_and_recovers_after_lock_release
app::tests::availability::exhausted_pool_returns_503_and_recovers_when_a_connection_is_returned
app::tests::availability::pool_timeout_returns_503_without_exposing_database_details
app::tests::concurrency::capacity::routes_share_32_slots_and_cancellation_releases_capacity
app::tests::concurrency::recovery::body_timeouts_release_all_request_slots
app::tests::concurrency::recovery::success_and_validation_errors_do_not_leak_capacity
app::tests::cors::allowed_origin_can_read_success_and_error_responses
app::tests::cors::configured_origins_replace_local_defaults
app::tests::cors::normalized_origins_authorize_browser_requests
app::tests::cors::preflight_allows_local_frontends_and_explicit_methods_and_headers
app::tests::cors::requests_without_origin_do_not_receive_allow_origin_header
app::tests::cors::unknown_origins_receive_no_cors_authorization
app::tests::deadlines::incomplete_bodies_timeout_on_create_and_update_routes
app::tests::deadlines::json_routes_document_request_timeout
app::tests::deadlines::receiving_chunks_does_not_reset_body_deadline
app::tests::fallbacks::missing_resource_keeps_its_specific_not_found_message
app::tests::fallbacks::unknown_routes_return_json_404_for_different_methods
app::tests::fallbacks::unsupported_methods_return_json_405_and_preserve_allowed_methods
app::tests::hosts::authorities::validates_absolute_uri_and_rejects_conflicting_authorities
app::tests::hosts::authorities::validates_http2_authority_without_requiring_a_host_header
app::tests::hosts::configuration::configured_hosts_replace_defaults_independently_of_cors
app::tests::hosts::mutations::rejected_hosts_cannot_read_or_modify_lists_and_tasks
app::tests::hosts::requests::accepts_local_hosts_with_ports_and_normalized_names
app::tests::hosts::requests::forwarded_headers_and_origin_do_not_override_host_validation
app::tests::hosts::requests::rejects_missing_duplicate_and_malformed_hosts
app::tests::hosts::requests::rejects_unknown_hosts_on_routes_fallbacks_and_cors_preflights
app::tests::hosts::schemas::all_operations_document_host_rejections
app::tests::limits::body::json_body_limit_is_64_kib_for_create_and_update_routes
app::tests::limits::fields::accepts_unicode_fields_at_limits
app::tests::limits::fields::oversized_fields_are_rejected_without_changing_data
app::tests::limits::schemas::documented_field_limits_match_domain_limits
app::tests::lists::creation::creates_list_with_trimmed_name_and_uuid
app::tests::lists::creation::invalid_requests_return_json_errors_without_creating_lists
app::tests::lists::deletes::deletes_list_and_returns_not_found_afterwards
app::tests::lists::deletes::deleting_list_removes_tasks_and_preserves_other_lists
app::tests::lists::listing::returns_created_list_by_id
app::tests::lists::listing::returns_empty_when_no_lists_exist
app::tests::lists::schemas::openapi_includes_all_list_operations
app::tests::lists::updates::updates_list_and_exposes_updated_name_in_listing
app::tests::ownership::collections_and_mutations_are_scoped_to_the_user
app::tests::pagination::pages::defaults_and_maximum_limit_bound_responses
app::tests::pagination::pages::empty_pages_are_distinguished_from_missing_lists
app::tests::pagination::pages::paginates_both_collections_in_name_and_id_order
app::tests::pagination::schemas::documents_query_limits_and_typed_page_responses
app::tests::pagination::validation::rejects_invalid_queries_with_json_errors_before_handlers
app::tests::refresh::concurrent_refresh_requests_can_consume_the_token_only_once
app::tests::refresh::openapi_documents_refresh_without_an_access_token_requirement
app::tests::refresh::persists_only_the_hash_and_keeps_the_original_session_deadline
app::tests::refresh::rejects_invalid_refresh_credentials_and_keeps_tokens_in_their_own_roles
app::tests::refresh::renews_after_access_token_expires_and_rotates_the_refresh_token
app::tests::refresh::rolls_back_refresh_rotation_when_the_persisted_session_id_is_invalid
app::tests::request_logs::logging::captures_event_first_used_on_thread_without_local_subscriber
app::tests::request_logs::logging::internal_error_is_logged_in_request_span
app::tests::request_logs::logging::request_log_has_method_path_status_and_latency_without_request_contents
app::tests::request_logs::logging::warn_filter_suppresses_info_request_logs
app::tests::request_logs::paths::parameterized_routes_log_patterns_without_resource_ids
app::tests::request_logs::paths::unknown_paths_use_a_fixed_marker_regardless_of_length
app::tests::request_validation::openapi_disallows_unknown_request_fields
app::tests::request_validation::rejects_unknown_fields_when_creating_list
app::tests::request_validation::rejects_unknown_fields_without_creating_task
app::tests::request_validation::rejects_unknown_fields_without_updating_list
app::tests::signin::openapi_documents_signin
app::tests::signin::signin_issues_signed_token_for_the_registered_user
app::tests::signin::signin_rejects_invalid_input_before_authentication
app::tests::signin::signin_returns_the_same_error_for_wrong_password_and_unknown_email
app::tests::signout::signed_token_without_a_session_id_is_rejected
app::tests::signout::signout_revokes_the_session_even_after_reopening_the_database
app::tests::signup::openapi_documents_signup_with_separate_request_and_response
app::tests::signup::signup_creates_user_and_returns_only_public_fields
app::tests::signup::signup_rejects_invalid_inputs_without_creating_users
app::tests::signup::signup_returns_conflict_for_duplicate_email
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
app::tests::tasks::schemas::documents_task_creation_and_optional_description
app::tests::tasks::schemas::documents_task_deletion_without_success_body
app::tests::tasks::schemas::documents_task_listing
app::tests::tasks::schemas::documents_task_update
app::tests::tasks::schemas::request_description_remains_optional_and_nullable
app::tests::tasks::schemas::response_description_is_required_and_nullable
app::tests::tasks::updates::null_removes_description
app::tests::tasks::updates::omitted_description_keeps_previous_value
app::tests::tasks::updates::rejects_empty_name_without_changing_task
app::tests::tasks::updates::rejects_invalid_task_id
app::tests::tasks::updates::rejects_invalid_description_fields_without_changing_task
app::tests::tasks::updates::returns_not_found_for_missing_task
app::tests::tasks::updates::updates_name_and_description
```

### Configuração

```text
config::tests::inputs::configured_http_values_reach_the_application
config::tests::inputs::missing_or_empty_log_filter_keeps_info_default
config::tests::values::accepts_custom_address_and_database_path
config::tests::values::overriding_one_value_keeps_the_other_default
config::tests::values::rejects_empty_database_path_instead_of_using_default
config::tests::values::rejects_invalid_addresses_instead_of_using_default
config::tests::values::rejects_missing_or_malformed_jwt_secret
config::tests::values::uses_defaults_when_variables_are_absent
```

### Infraestrutura HTTP

```text
infra::http::cors::tests::normalizes_origins_to_browser_representation
infra::http::cors::tests::parses_explicit_origins_separated_by_commas
infra::http::cors::tests::rejects_empty_configuration
infra::http::cors::tests::rejects_invalid_origins_before_building_layer
infra::http::error::tests::internal_error_does_not_expose_its_cause_in_response
infra::http::hosts::tests::defaults_allow_only_local_hosts
infra::http::hosts::tests::parses_explicit_hosts_and_normalizes_names_and_addresses
infra::http::hosts::tests::rejects_empty_configuration_and_invalid_hosts
infra::http::server::connections::tests::clones_share_64_slots_and_dropping_a_socket_releases_capacity
infra::http::server::connections::tests::preserves_vectored_writes_and_sends_buffers_in_order
infra::http::server::tests::shutdown_deadline_starts_at_signal_and_expires_after_15_seconds
```

### Banco, pool e migrations

```text
infra::database::sqlite::pool_tests::capacity::cancelled_waiter_does_not_lose_capacity
infra::database::sqlite::pool_tests::capacity::clones_share_limit_and_waiting_has_a_deadline
infra::database::sqlite::pool_tests::recovery::cancelling_a_transaction_rolls_back_and_restores_capacity
infra::database::sqlite::pool_tests::recovery::unfinished_transaction_rolls_back_and_releases_write_lock
infra::database::sqlite::pool_tests::reuse::keeps_foreign_keys_enabled_when_reusing_a_connection
infra::database::sqlite::pool_tests::reuse::reuses_connection_after_success_and_sql_error
infra::database::sqlite::tests::concurrent_startups_apply_initial_migration_once
infra::database::sqlite::tests::existing_compatible_schema_is_adopted_without_rewriting_data
infra::database::sqlite::tests::existing_schema_without_foreign_keys_is_rejected
infra::database::sqlite::tests::fresh_schema_requires_an_existing_owner_for_every_list
infra::database::sqlite::tests::initial_migration_rejects_a_legacy_database_without_changing_application_data
infra::database::sqlite::tests::opening_an_existing_database_skips_its_applied_migration
infra::database::sqlite::tests::waiting_write_returns_busy_after_timeout
infra::database::sqlite::tests::waiting_write_succeeds_when_other_transaction_releases_lock
```

### Paginação compartilhada

```text
shared::pagination::tests::extra_record_is_used_only_to_detect_next_page
shared::pagination::tests::validates_limit_and_preserves_offset
```

### Testes do binário em processo separado

- `openapi.rs`: `exports_openapi_without_starting_the_server_or_opening_a_database`
- `openapi.rs`: `reports_failure_when_the_output_cannot_be_written`
- `connections.rs`: `keeps_64_connections_rejects_excess_and_reuses_released_capacity`
- `header_timeout.rs`: `closes_idle_connections_and_incomplete_headers`
- `header_timeout.rs`: `receiving_header_chunks_does_not_reset_deadline`
- `header_timeout.rs`: `headers_and_body_have_independent_deadlines`
- `header_timeout.rs`: `applies_header_deadline_to_reused_connections`
- `shutdown.rs`: `sigint_shuts_down_idle_server_successfully`
- `shutdown.rs`: `sigterm_waits_for_in_flight_request_to_finish`
- `hosts.rs`: `rejects_untrusted_destinations_over_tcp_without_creating_lists`
- `startup.rs`: `invalid_configuration_reports_variable_without_panicking`
- `startup.rs`: `invalid_dotenv_reports_failure_without_disclosing_jwt_secret`
- `startup.rs`: `non_unicode_jwt_secret_reports_variable_without_disclosing_its_value` (Unix)
- `startup.rs`: `unknown_argument_is_rejected_before_loading_configuration`
- `startup.rs`: `database_failure_reports_path_and_cause_without_panicking`
- `startup.rs`: `occupied_port_reports_address_and_cause_without_panicking`
