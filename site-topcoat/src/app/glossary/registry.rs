use super::entry::GlossaryEntry;

#[derive(Clone, Copy)]
pub enum GlossaryTerm {
    Arc,
    AsRef,
    Async,
    Cargo,
    CfgTest,
    Clone,
    Crate,
    Debug,
    Default,
    Dto,
    FromInto,
    Generics,
    Json,
    JsonFormat,
    MacroBang,
    Map,
    MapErr,
    Mutex,
    Option,
    Ownership,
    QuestionMark,
    Result,
    Shadowing,
    State,
    Strings,
    ToOwned,
    ToString,
    Trait,
}

impl GlossaryTerm {
    pub fn from_key(key: &str) -> Option<Self> {
        Some(match key {
            "arc" => Self::Arc,
            "as_ref" => Self::AsRef,
            "async" => Self::Async,
            "cargo" => Self::Cargo,
            "cfg_test" => Self::CfgTest,
            "clone" => Self::Clone,
            "crate" => Self::Crate,
            "debug" => Self::Debug,
            "default" => Self::Default,
            "dto" => Self::Dto,
            "from_into" => Self::FromInto,
            "generics" => Self::Generics,
            "json" => Self::Json,
            "json_format" => Self::JsonFormat,
            "macro_bang" => Self::MacroBang,
            "map" => Self::Map,
            "map_err" => Self::MapErr,
            "mutex" => Self::Mutex,
            "option" => Self::Option,
            "ownership" => Self::Ownership,
            "question_mark" => Self::QuestionMark,
            "result" => Self::Result,
            "shadowing" => Self::Shadowing,
            "state" => Self::State,
            "strings" => Self::Strings,
            "to_owned" => Self::ToOwned,
            "to_string" => Self::ToString,
            "trait" => Self::Trait,
            _ => return None,
        })
    }

    pub fn entry(self) -> GlossaryEntry {
        GlossaryEntry::parse(self.markdown())
    }

    fn markdown(self) -> &'static str {
        match self {
            Self::Arc => include_str!("../../conteudo/glossary/arc.md"),
            Self::AsRef => include_str!("../../conteudo/glossary/as_ref.md"),
            Self::Async => include_str!("../../conteudo/glossary/async.md"),
            Self::Cargo => include_str!("../../conteudo/glossary/cargo.md"),
            Self::CfgTest => include_str!("../../conteudo/glossary/cfg_test.md"),
            Self::Clone => include_str!("../../conteudo/glossary/clone.md"),
            Self::Crate => include_str!("../../conteudo/glossary/crate.md"),
            Self::Debug => include_str!("../../conteudo/glossary/debug.md"),
            Self::Default => include_str!("../../conteudo/glossary/default.md"),
            Self::Dto => include_str!("../../conteudo/glossary/dto.md"),
            Self::FromInto => include_str!("../../conteudo/glossary/from_into.md"),
            Self::Generics => include_str!("../../conteudo/glossary/generics.md"),
            Self::Json => include_str!("../../conteudo/glossary/json.md"),
            Self::JsonFormat => include_str!("../../conteudo/glossary/json_format.md"),
            Self::MacroBang => include_str!("../../conteudo/glossary/macro_bang.md"),
            Self::Map => include_str!("../../conteudo/glossary/map.md"),
            Self::MapErr => include_str!("../../conteudo/glossary/map_err.md"),
            Self::Mutex => include_str!("../../conteudo/glossary/mutex.md"),
            Self::Option => include_str!("../../conteudo/glossary/option.md"),
            Self::Ownership => include_str!("../../conteudo/glossary/ownership.md"),
            Self::QuestionMark => include_str!("../../conteudo/glossary/question_mark.md"),
            Self::Result => include_str!("../../conteudo/glossary/result.md"),
            Self::Shadowing => include_str!("../../conteudo/glossary/shadowing.md"),
            Self::State => include_str!("../../conteudo/glossary/state.md"),
            Self::Strings => include_str!("../../conteudo/glossary/strings.md"),
            Self::ToOwned => include_str!("../../conteudo/glossary/to_owned.md"),
            Self::ToString => include_str!("../../conteudo/glossary/to_string.md"),
            Self::Trait => include_str!("../../conteudo/glossary/trait.md"),
        }
    }
}
