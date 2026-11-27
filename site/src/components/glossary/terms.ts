import term_arc from "./terms/arc"
import term_as_ref from "./terms/as_ref"
import term_async from "./terms/async"
import term_cargo from "./terms/cargo"
import term_cfg_test from "./terms/cfg_test"
import term_clone from "./terms/clone"
import term_crate from "./terms/crate"
import term_debug from "./terms/debug"
import term_default from "./terms/default"
import term_dto from "./terms/dto"
import term_from_into from "./terms/from_into"
import term_generics from "./terms/generics"
import term_json from "./terms/json"
import term_json_format from "./terms/json_format"
import term_macro_bang from "./terms/macro_bang"
import term_map from "./terms/map"
import term_map_err from "./terms/map_err"
import term_mutex from "./terms/mutex"
import term_option from "./terms/option"
import term_ownership from "./terms/ownership"
import term_question_mark from "./terms/question_mark"
import term_result from "./terms/result"
import term_shadowing from "./terms/shadowing"
import term_state from "./terms/state"
import term_strings from "./terms/strings"
import term_thiserror from "./terms/thiserror"
import term_to_owned from "./terms/to_owned"
import term_to_string from "./terms/to_string"
import term_trait from "./terms/trait"

export const terms = {
  arc: term_arc,
  as_ref: term_as_ref,
  async: term_async,
  cargo: term_cargo,
  cfg_test: term_cfg_test,
  clone: term_clone,
  crate: term_crate,
  debug: term_debug,
  default: term_default,
  dto: term_dto,
  from_into: term_from_into,
  generics: term_generics,
  json: term_json,
  json_format: term_json_format,
  macro_bang: term_macro_bang,
  map: term_map,
  map_err: term_map_err,
  mutex: term_mutex,
  option: term_option,
  ownership: term_ownership,
  question_mark: term_question_mark,
  result: term_result,
  shadowing: term_shadowing,
  state: term_state,
  strings: term_strings,
  thiserror: term_thiserror,
  to_owned: term_to_owned,
  to_string: term_to_string,
  trait: term_trait,
}

export type GlossaryTerm = keyof typeof terms
