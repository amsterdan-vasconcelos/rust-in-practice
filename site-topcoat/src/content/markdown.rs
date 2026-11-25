use topcoat::{
    Result,
    context::Cx,
    view::{View, component, view},
};

use crate::{
    app::glossary::{group::glossary_group, item::glossary_item, registry::GlossaryTerm},
    components::code::code,
};

use super::inline::inline_markdown;

#[derive(Clone)]
pub enum MarkdownBlock {
    Paragraph(String),
    Heading {
        level: u8,
        title: String,
        id: Option<String>,
    },
    Code {
        language: String,
        label: String,
        source: String,
    },
    List {
        ordered: bool,
        items: Vec<String>,
    },
    Glossary(Vec<GlossaryTerm>),
}

pub fn parse_blocks(markdown: &str) -> Vec<MarkdownBlock> {
    let lines: Vec<_> = markdown.lines().collect();
    let mut blocks = Vec::new();
    let mut index = 0;

    while index < lines.len() {
        let line = lines[index].trim();
        if line.is_empty() {
            index += 1;
            continue;
        }

        if line == "::: glossary" {
            index += 1;
            let mut terms = Vec::new();
            while index < lines.len() && lines[index].trim() != ":::" {
                if let Some(key) = lines[index]
                    .trim()
                    .strip_prefix("- {glossary ")
                    .and_then(|term| term.strip_suffix('}'))
                {
                    if let Some(term) = GlossaryTerm::from_key(key) {
                        terms.push(term);
                    }
                }
                index += 1;
            }
            index += usize::from(index < lines.len());
            blocks.push(MarkdownBlock::Glossary(terms));
            continue;
        }

        if line.starts_with("```") {
            let (language, label) = parse_fence_info(line);
            index += 1;
            let start = index;
            while index < lines.len() && !lines[index].trim().starts_with("```") {
                index += 1;
            }
            blocks.push(MarkdownBlock::Code {
                language,
                label,
                source: lines[start..index].join("\n"),
            });
            index += usize::from(index < lines.len());
            continue;
        }

        if line.starts_with('#') {
            let level = line
                .chars()
                .take_while(|character| *character == '#')
                .count() as u8;
            let heading = line[level as usize..].trim();
            let (title, id) = parse_heading_id(heading);
            blocks.push(MarkdownBlock::Heading { level, title, id });
            index += 1;
            continue;
        }

        if let Some((ordered, _)) = list_item(line) {
            let mut items = Vec::new();
            while index < lines.len() {
                let candidate = lines[index].trim();
                let Some((candidate_ordered, item)) = list_item(candidate) else {
                    break;
                };
                if candidate_ordered != ordered {
                    break;
                }
                items.push(item.to_owned());
                index += 1;
            }
            blocks.push(MarkdownBlock::List { ordered, items });
            continue;
        }

        let start = index;
        while index < lines.len() {
            let candidate = lines[index].trim();
            if candidate.is_empty()
                || candidate.starts_with('#')
                || candidate.starts_with("```")
                || candidate == "::: glossary"
                || list_item(candidate).is_some()
            {
                break;
            }
            index += 1;
        }
        blocks.push(MarkdownBlock::Paragraph(
            lines[start..index]
                .iter()
                .map(|line| line.trim())
                .collect::<Vec<_>>()
                .join(" "),
        ));
    }

    blocks
}

fn parse_fence_info(line: &str) -> (String, String) {
    let info = line.trim_start_matches('`').trim();
    let (language, attributes) = info.split_once(' ').unwrap_or((info, ""));
    let label = attributes
        .strip_prefix("title=\"")
        .and_then(|value| value.strip_suffix('"'))
        .unwrap_or("Code example");
    (language.to_owned(), label.to_owned())
}

fn parse_heading_id(heading: &str) -> (String, Option<String>) {
    let Some((title, id)) = heading.rsplit_once(" {#") else {
        return (heading.to_owned(), None);
    };
    let Some(id) = id.strip_suffix('}') else {
        return (heading.to_owned(), None);
    };
    (title.to_owned(), Some(id.to_owned()))
}

fn list_item(line: &str) -> Option<(bool, &str)> {
    if let Some(item) = line.strip_prefix("- ") {
        return Some((false, item));
    }
    let (number, item) = line.split_once(". ")?;
    number.parse::<usize>().ok().map(|_| (true, item))
}

#[component]
pub async fn render_markdown(cx: &Cx, blocks: &[MarkdownBlock]) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        for block in blocks {
            match block {
                MarkdownBlock::Paragraph(text) => <p>inline_markdown(source: text)</p>,
                MarkdownBlock::Heading { level, title, id } => {
                    if *level <= 2 {
                        <h3
                            if let Some(id) = id {
                                id=(id)
                            }
                            class="pt-2 text-lg font-bold"
                        >
                            inline_markdown(source: title)
                        </h3>
                    } else if *level == 3 {
                        <h4
                            if let Some(id) = id {
                                id=(id)
                            }
                            class="pt-2 font-semibold"
                        >
                            inline_markdown(source: title)
                        </h4>
                    } else {
                        <h5
                            if let Some(id) = id {
                                id=(id)
                            }
                            class="font-semibold"
                        >
                            inline_markdown(source: title)
                        </h5>
                    }
                }
                MarkdownBlock::Code { language, label, source } => code(
                    label: label,
                    language: language,
                    source: source
                ),
                MarkdownBlock::List { ordered, items } => {
                    if *ordered {
                        <ol class="list-decimal pl-5">
                            for item in items {
                                <li>inline_markdown(source: item)</li>
                            }
                        </ol>
                    } else {
                        <ul class="list-disc pl-5">
                            for item in items {
                                <li>inline_markdown(source: item)</li>
                            }
                        </ul>
                    }
                }
                MarkdownBlock::Glossary(terms) => glossary_group(
                    for term in terms {
                        glossary_item(term: *term)
                    }
                ),
            }
        }
    })
}
