import term_arc from "./terms/arc"
import term_argon2id from "./terms/argon2id"
import term_as_ref from "./terms/as_ref"
import term_async from "./terms/async"
import term_cargo from "./terms/cargo"
import term_cargo_artifacts from "./terms/cargo_artifacts"
import term_cargo_commands from "./terms/cargo_commands"
import term_cargo_features from "./terms/cargo_features"
import term_cfg_test from "./terms/cfg_test"
import term_clippy from "./terms/clippy"
import term_clone from "./terms/clone"
import term_closures from "./terms/closures"
import term_connection_pool from "./terms/connection_pool"
import term_cors from "./terms/cors"
import term_crate from "./terms/crate"
import term_database_migration from "./terms/database_migration"
import term_debug from "./terms/debug"
import term_default from "./terms/default"
import term_domain_validation from "./terms/domain_validation"
import term_dto from "./terms/dto"
import term_enum_match from "./terms/enum_match"
import term_environment_variables from "./terms/environment_variables"
import term_error_source from "./terms/error_source"
import term_extractors from "./terms/extractors"
import term_fallible_conversion from "./terms/fallible_conversion"
import term_foreign_key from "./terms/foreign_key"
import term_from_into from "./terms/from_into"
import term_generics from "./terms/generics"
import term_http from "./terms/http"
import term_http_tests from "./terms/http_tests"
import term_include_str from "./terms/include_str"
import term_into_response from "./terms/into_response"
import term_iterators from "./terms/iterators"
import term_json from "./terms/json"
import term_json_format from "./terms/json_format"
import term_jwt from "./terms/jwt"
import term_let_else from "./terms/let_else"
import term_macro_bang from "./terms/macro_bang"
import term_map from "./terms/map"
import term_map_err from "./terms/map_err"
import term_map_or from "./terms/map_or"
import term_memory_db from "./terms/memory_db"
import term_middleware from "./terms/middleware"
import term_mise from "./terms/mise"
import term_modules from "./terms/modules"
import term_mutex from "./terms/mutex"
import term_newtype from "./terms/newtype"
import term_openapi from "./terms/openapi"
import term_option from "./terms/option"
import term_ownership from "./terms/ownership"
import term_pagination from "./terms/pagination"
import term_path_query from "./terms/path_query"
import term_question_mark from "./terms/question_mark"
import term_refresh_token from "./terms/refresh_token"
import term_result from "./terms/result"
import term_router from "./terms/router"
import term_rust_toolchain from "./terms/rust_toolchain"
import term_serde from "./terms/serde"
import term_shadowing from "./terms/shadowing"
import term_shell_path from "./terms/shell_path"
import term_sort_keys from "./terms/sort_keys"
import term_spawn_blocking from "./terms/spawn_blocking"
import term_sql_index from "./terms/sql_index"
import term_sql_order from "./terms/sql_order"
import term_sql_parameters from "./terms/sql_parameters"
import term_sql_returning from "./terms/sql_returning"
import term_sql_schema from "./terms/sql_schema"
import term_sql_transaction from "./terms/sql_transaction"
import term_sqlite_wal from "./terms/sqlite_wal"
import term_sqlx from "./terms/sqlx"
import term_state from "./terms/state"
import term_strings from "./terms/strings"
import term_tcp_listener from "./terms/tcp_listener"
import term_test_double from "./terms/test_double"
import term_tests from "./terms/tests"
import term_thiserror from "./terms/thiserror"
import term_to_owned from "./terms/to_owned"
import term_to_string from "./terms/to_string"
import term_toasty from "./terms/toasty"
import term_tokio from "./terms/tokio"
import term_trait from "./terms/trait"
import term_unwrap from "./terms/unwrap"
import term_user_authorization from "./terms/user_authorization"
import term_uuid from "./terms/uuid"
import term_vec from "./terms/vec"
import term_xh from "./terms/xh"

export const terms = {
  arc: term_arc,
  argon2id: term_argon2id,
  as_ref: term_as_ref,
  async: term_async,
  cargo: term_cargo,
  cargo_artifacts: term_cargo_artifacts,
  cargo_commands: term_cargo_commands,
  cargo_features: term_cargo_features,
  cfg_test: term_cfg_test,
  clippy: term_clippy,
  clone: term_clone,
  closures: term_closures,
  connection_pool: term_connection_pool,
  cors: term_cors,
  crate: term_crate,
  database_migration: term_database_migration,
  debug: term_debug,
  default: term_default,
  domain_validation: term_domain_validation,
  dto: term_dto,
  enum_match: term_enum_match,
  environment_variables: term_environment_variables,
  error_source: term_error_source,
  extractors: term_extractors,
  fallible_conversion: term_fallible_conversion,
  foreign_key: term_foreign_key,
  from_into: term_from_into,
  generics: term_generics,
  http: term_http,
  http_tests: term_http_tests,
  include_str: term_include_str,
  into_response: term_into_response,
  iterators: term_iterators,
  json: term_json,
  json_format: term_json_format,
  jwt: term_jwt,
  let_else: term_let_else,
  macro_bang: term_macro_bang,
  map: term_map,
  map_err: term_map_err,
  map_or: term_map_or,
  memory_db: term_memory_db,
  middleware: term_middleware,
  mise: term_mise,
  modules: term_modules,
  mutex: term_mutex,
  newtype: term_newtype,
  openapi: term_openapi,
  option: term_option,
  ownership: term_ownership,
  pagination: term_pagination,
  path_query: term_path_query,
  question_mark: term_question_mark,
  refresh_token: term_refresh_token,
  result: term_result,
  router: term_router,
  rust_toolchain: term_rust_toolchain,
  serde: term_serde,
  shadowing: term_shadowing,
  shell_path: term_shell_path,
  sort_keys: term_sort_keys,
  spawn_blocking: term_spawn_blocking,
  sql_index: term_sql_index,
  sql_order: term_sql_order,
  sql_parameters: term_sql_parameters,
  sql_returning: term_sql_returning,
  sql_schema: term_sql_schema,
  sql_transaction: term_sql_transaction,
  sqlite_wal: term_sqlite_wal,
  sqlx: term_sqlx,
  state: term_state,
  strings: term_strings,
  tcp_listener: term_tcp_listener,
  test_double: term_test_double,
  tests: term_tests,
  thiserror: term_thiserror,
  to_owned: term_to_owned,
  to_string: term_to_string,
  toasty: term_toasty,
  tokio: term_tokio,
  trait: term_trait,
  unwrap: term_unwrap,
  user_authorization: term_user_authorization,
  uuid: term_uuid,
  vec: term_vec,
  xh: term_xh,
}

export type GlossaryTerm = keyof typeof terms
