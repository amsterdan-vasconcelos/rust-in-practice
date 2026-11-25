use topcoat::{
    Result,
    context::Cx,
    metadata::Metadata,
    view::{View, component, view},
};

use crate::components::lesson::{
    layout::lesson_layout,
    lesson::{
        lesson, lesson_body, lesson_chapter, lesson_description, lesson_subchapter, lesson_title,
    },
    outline::OutlineItem,
};

use super::{
    markdown::{MarkdownBlock, parse_blocks, render_markdown},
    navigation::api_01_navigation,
};

#[derive(Clone)]
struct LessonMetadata {
    title: String,
    description: String,
    number: u8,
    total: u8,
    canonical: String,
    objectives: Vec<String>,
}

struct LessonDocument {
    metadata: LessonMetadata,
    chapters: Vec<LessonChapter>,
}

struct LessonChapter {
    id: String,
    title: String,
    content: Vec<ChapterContent>,
}

enum ChapterContent {
    Block(MarkdownBlock),
    Subchapter(LessonSubchapter),
}

struct LessonSubchapter {
    id: String,
    title: String,
    blocks: Vec<MarkdownBlock>,
}

fn parse_document(markdown: &str) -> LessonDocument {
    let (frontmatter, body) = split_frontmatter(markdown);
    let metadata = parse_metadata(frontmatter);
    let mut chapters: Vec<LessonChapter> = Vec::new();
    let mut active_subchapter = None;

    for block in parse_blocks(body) {
        match block {
            MarkdownBlock::Heading {
                level: 2,
                title,
                id,
            } => {
                active_subchapter = None;
                chapters.push(LessonChapter {
                    id: id.unwrap_or_else(|| slug(&title)),
                    title,
                    content: Vec::new(),
                });
            }
            MarkdownBlock::Heading {
                level: 3,
                title,
                id,
            } => {
                if let Some(chapter) = chapters.last_mut() {
                    let subchapter = LessonSubchapter {
                        id: id.unwrap_or_else(|| slug(&title)),
                        title,
                        blocks: Vec::new(),
                    };
                    chapter.content.push(ChapterContent::Subchapter(subchapter));
                    active_subchapter = Some(chapter.content.len() - 1);
                }
            }
            block => {
                if let Some(chapter) = chapters.last_mut() {
                    if let Some(ChapterContent::Subchapter(subchapter)) =
                        active_subchapter.and_then(|index| chapter.content.get_mut(index))
                    {
                        subchapter.blocks.push(block);
                    } else {
                        chapter.content.push(ChapterContent::Block(block));
                    }
                }
            }
        }
    }

    LessonDocument { metadata, chapters }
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

fn parse_metadata(frontmatter: &str) -> LessonMetadata {
    let mut metadata = LessonMetadata {
        title: String::new(),
        description: String::new(),
        number: 1,
        total: 1,
        canonical: String::new(),
        objectives: Vec::new(),
    };
    let mut reading_objectives = false;

    for line in frontmatter.lines() {
        let line = line.trim();
        if reading_objectives {
            if let Some(objective) = line.strip_prefix("- ") {
                metadata.objectives.push(unquote(objective));
                continue;
            }
            reading_objectives = false;
        }
        if line == "objectives:" {
            reading_objectives = true;
        } else if let Some((key, value)) = line.split_once(':') {
            match key.trim() {
                "title" => metadata.title = unquote(value.trim()),
                "description" => metadata.description = unquote(value.trim()),
                "canonical" => metadata.canonical = unquote(value.trim()),
                "number" => metadata.number = value.trim().parse().unwrap_or(1),
                "total" => metadata.total = value.trim().parse().unwrap_or(1),
                _ => {}
            }
        }
    }
    metadata
}

fn unquote(value: &str) -> String {
    serde_json::from_str(value).unwrap_or_else(|_| value.trim_matches('"').to_owned())
}

fn slug(title: &str) -> String {
    title
        .chars()
        .filter_map(|character| {
            if character.is_alphanumeric() {
                Some(character.to_lowercase().to_string())
            } else if character.is_whitespace() || character == '-' {
                Some("-".to_owned())
            } else {
                None
            }
        })
        .collect::<String>()
        .split('-')
        .filter(|part| !part.is_empty())
        .collect::<Vec<_>>()
        .join("-")
}

pub fn lesson_metadata(markdown: &'static str) -> Metadata {
    Metadata::from_fn(async move |_| {
        let metadata = parse_metadata(split_frontmatter(markdown).0);
        let mut page = Metadata::new()
            .title(metadata.title)
            .description(metadata.description);
        if !metadata.canonical.is_empty() {
            page = page.canonical(metadata.canonical);
        }
        Ok(page)
    })
}

#[component]
pub async fn lesson_page(cx: &Cx, markdown: &'static str, current_href: &str) -> Result<impl View> {
    let document = parse_document(markdown);
    let navigation = api_01_navigation();
    let outline = document
        .chapters
        .iter()
        .flat_map(|chapter| {
            std::iter::once(OutlineItem {
                id: chapter.id.clone(),
                title: chapter.title.clone(),
            })
            .chain(chapter.content.iter().filter_map(|content| match content {
                ChapterContent::Subchapter(subchapter) => Some(OutlineItem {
                    id: subchapter.id.clone(),
                    title: subchapter.title.clone(),
                }),
                ChapterContent::Block(_) => None,
            }))
        })
        .collect::<Vec<_>>();
    let _ = cx;

    Ok(view! {
        lesson_layout(
            number: document.metadata.number,
            href: current_href,
            groups: &navigation.groups,
            outline: &outline,
            lesson(
                lesson_title(
                    number: document.metadata.number,
                    total: document.metadata.total,
                    title: &document.metadata.title
                )
                lesson_description(items: &document.metadata.objectives)
                lesson_body(
                    for chapter in &document.chapters {
                        lesson_chapter(
                            id: &chapter.id,
                            title: &chapter.title,
                            for content in &chapter.content {
                                match content {
                                    ChapterContent::Block(block) => render_markdown(
                                        blocks: std::slice::from_ref(block)
                                    ),
                                    ChapterContent::Subchapter(subchapter) => lesson_subchapter(
                                        id: &subchapter.id,
                                        title: &subchapter.title,
                                        render_markdown(blocks: &subchapter.blocks)
                                    ),
                                }
                            }
                        )
                    }
                )
            )
        )
    })
}
