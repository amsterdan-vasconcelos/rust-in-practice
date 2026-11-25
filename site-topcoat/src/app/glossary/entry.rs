use crate::content::markdown::{MarkdownBlock, parse_blocks};

#[derive(Clone)]
pub struct GlossaryEntry {
    pub label: String,
    pub description: String,
    pub example: Vec<MarkdownBlock>,
    pub steps: Vec<String>,
    pub implementation: Option<GlossaryImplementation>,
    pub references: Vec<GlossaryReference>,
}

#[derive(Clone)]
pub struct GlossaryImplementation {
    pub title: String,
    pub source: String,
    pub code: String,
    pub description: String,
}

#[derive(Clone)]
pub struct GlossaryReference {
    pub label: String,
    pub href: String,
}

impl GlossaryEntry {
    pub fn parse(markdown: &str) -> Self {
        let (metadata, body) = split_frontmatter(markdown);
        let label = metadata_value(metadata, "label");
        let description = metadata_value(metadata, "description");

        let example_markdown = directive(body, "example").unwrap_or_default();
        let steps = directive(body, "steps")
            .unwrap_or_default()
            .lines()
            .filter_map(|line| line.strip_prefix("- "))
            .map(str::to_owned)
            .collect();
        let implementation = directive(body, "implementation").map(parse_implementation);
        let references = directive(body, "references")
            .unwrap_or_default()
            .lines()
            .filter_map(parse_reference)
            .collect();

        Self {
            label,
            description,
            example: parse_blocks(example_markdown),
            steps,
            implementation,
            references,
        }
    }
}

fn split_frontmatter(markdown: &str) -> (&str, &str) {
    let Some(rest) = markdown.strip_prefix("---\n") else {
        return ("", markdown);
    };
    let Some(end) = rest.find("\n---\n") else {
        return ("", markdown);
    };
    (&rest[..end], &rest[end + 5..])
}

fn metadata_value(metadata: &str, key: &str) -> String {
    metadata
        .lines()
        .find_map(|line| {
            let (field, value) = line.split_once(':')?;
            (field.trim() == key).then(|| unquote(value.trim()))
        })
        .unwrap_or_default()
}

fn unquote(value: &str) -> String {
    serde_json::from_str(value).unwrap_or_else(|_| value.trim_matches('"').to_owned())
}

fn directive<'a>(body: &'a str, name: &str) -> Option<&'a str> {
    let opening = format!("::: {name}\n");
    let content = body.split_once(&opening)?.1;
    Some(
        content
            .split_once("\n:::")
            .map_or(content, |(content, _)| content),
    )
}

fn parse_implementation(source: &str) -> GlossaryImplementation {
    let mut lines = source.lines();
    let title = lines
        .next()
        .and_then(|line| line.strip_prefix("title: "))
        .map(unquote)
        .unwrap_or_default();
    let source_url = lines
        .next()
        .and_then(|line| line.strip_prefix("source: "))
        .map(unquote)
        .unwrap_or_default();
    let rest = lines.collect::<Vec<_>>().join("\n");
    let (code, description) = extract_code_fence(&rest);

    GlossaryImplementation {
        title,
        source: source_url,
        code,
        description,
    }
}

fn extract_code_fence(source: &str) -> (String, String) {
    let Some(start) = source.find("```rust\n") else {
        return (String::new(), source.trim().to_owned());
    };
    let code_start = start + "```rust\n".len();
    let Some(end) = source[code_start..].find("\n```") else {
        return (String::new(), source.trim().to_owned());
    };
    let code = source[code_start..code_start + end].to_owned();
    let description = source[code_start + end + 4..].trim().to_owned();
    (code, description)
}

fn parse_reference(line: &str) -> Option<GlossaryReference> {
    let line = line.strip_prefix("- [")?;
    let (label, href) = line.split_once("](")?;
    let href = href.strip_suffix(')')?;
    Some(GlossaryReference {
        label: label.to_owned(),
        href: href.to_owned(),
    })
}
