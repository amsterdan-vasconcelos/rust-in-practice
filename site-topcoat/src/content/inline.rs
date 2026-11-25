use topcoat::{
    Result,
    context::Cx,
    view::{View, component, view},
};

enum InlineNode {
    Text(String),
    Code(String),
    Strong(String),
    Emphasis(String),
    Link { label: String, href: String },
}

fn parse_inline(source: &str) -> Vec<InlineNode> {
    let mut nodes = Vec::new();
    let mut rest = source;

    while !rest.is_empty() {
        let candidates = [
            rest.find('`'),
            rest.find('['),
            rest.find("**"),
            rest.find('*'),
        ];
        let next = candidates.into_iter().flatten().min();
        let Some(index) = next else {
            nodes.push(InlineNode::Text(rest.to_string()));
            break;
        };

        if index > 0 {
            nodes.push(InlineNode::Text(rest[..index].to_string()));
            rest = &rest[index..];
        }

        if rest.starts_with('`') {
            if let Some(end) = rest[1..].find('`') {
                nodes.push(InlineNode::Code(rest[1..end + 1].to_string()));
                rest = &rest[end + 2..];
            } else {
                nodes.push(InlineNode::Text(rest.to_string()));
                break;
            }
        } else if let Some(label_end) = rest.find("](") {
            if let Some(href_end) = rest[label_end + 2..].find(')') {
                let href_end = label_end + 2 + href_end;
                nodes.push(InlineNode::Link {
                    label: rest[1..label_end].to_string(),
                    href: rest[label_end + 2..href_end].to_string(),
                });
                rest = &rest[href_end + 1..];
            } else {
                nodes.push(InlineNode::Text("[".to_string()));
                rest = &rest[1..];
            }
        } else if let Some(content_end) = rest.strip_prefix("**").and_then(|text| text.find("**")) {
            nodes.push(InlineNode::Strong(rest[2..content_end + 2].to_string()));
            rest = &rest[content_end + 4..];
        } else if let Some(content_end) = rest.strip_prefix('*').and_then(|text| text.find('*')) {
            nodes.push(InlineNode::Emphasis(rest[1..content_end + 1].to_string()));
            rest = &rest[content_end + 2..];
        } else {
            nodes.push(InlineNode::Text(rest[..1].to_string()));
            rest = &rest[1..];
        }
    }

    nodes
}

#[component]
pub async fn inline_markdown(cx: &Cx, source: &str) -> Result<impl View> {
    let _ = cx;
    let nodes = parse_inline(source);

    Ok(view! {
        for node in &nodes {
            match node {
                InlineNode::Text(text) => (text),
                InlineNode::Code(code) => <code
                    class="rounded bg-catalog px-1 py-0.5 font-mono text-[.9em] text-rust-deep"
                >
                    (code)
                </code>,
                InlineNode::Strong(text) => <strong>(text)</strong>,
                InlineNode::Emphasis(text) => <em>(text)</em>,
                InlineNode::Link { label, href } => <a
                    class="font-semibold text-rust-deep underline underline-offset-4"
                    href=(href)
                    target="_blank"
                    rel="noopener"
                >
                    (label)
                </a>,
            }
        }
    })
}
