use serde::Deserialize;
use topcoat::{
    Result,
    context::Cx,
    view::{Child, View, component, view},
};

#[derive(Clone, Deserialize)]
pub struct LessonGroup {
    pub title: String,
    pub lessons: Vec<LessonLink>,
}

#[derive(Clone, Deserialize)]
pub struct LessonLink {
    pub number: u8,
    pub title: String,
    pub href: String,
}

const LESSON_LINK_CLASS: &str = "grid grid-cols-[1.5rem_1fr] gap-[.4rem] rounded-[5px] px-[.4rem] py-2 leading-[1.4] text-muted underline underline-offset-[.16em] aria-[current=page]:bg-rust-tint aria-[current=page]:font-[660] aria-[current=page]:text-rust-deep md:items-baseline md:border-l-2 md:border-transparent md:px-2 md:py-[.42rem] md:text-sm md:leading-[1.37] md:no-underline md:hover:bg-[#f2ede7] md:hover:text-ink md:focus-visible:outline-offset-[-1px] md:aria-[current=page]:border-l-rust md:aria-[current=page]:hover:bg-rust-tint md:aria-[current=page]:hover:text-rust-deep";

#[component]
pub async fn navigation_section(
    cx: &Cx,
    title: &str,
    aria_label: &str,
    class: &str,
    heading_class: &str,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <nav class=(class) aria-label=(aria_label)>
            <h2 class=(heading_class)>(title)</h2>
            (child)
        </nav>
    })
}

#[component]
pub async fn navigation_link(
    cx: &Cx,
    href: String,
    title: &str,
    class: &str,
    current: bool,
    number: Option<u8>,
) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <a
            class=(class)
            href=(href)
            if current {
                aria-current="page"
            }
        >
            if let Some(number) = number {
                <span
                    class="font-mono text-[.8125rem] leading-[1.4] text-rust-deep"
                    aria-hidden="true"
                >
                    (format!("{number:02}"))
                </span>
            }
            <span>(title)</span>
        </a>
    })
}

#[component]
pub async fn lesson_navigation(
    cx: &Cx,
    current_href: &str,
    groups: &[LessonGroup],
) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <aside
            class="min-w-0 md:sticky md:top-4 md:col-start-1 md:row-span-2 md:row-start-1 md:border-r md:border-line lg:row-span-1"
        >
            <div class="hidden md:block">
                navigation_section(
                    title: "Aulas do curso",
                    aria_label: "Aulas do curso",
                    class: "max-h-[calc(100vh-2rem)] overflow-auto py-[.8rem] pr-[.95rem]",
                    heading_class: "mt-1 pl-[.55rem] text-[1.65rem] tracking-[-.04em]",
                    for group in groups {
                        <section class="mt-[1.35rem]">
                            <h3
                                class="mx-[.55rem] mb-[.4rem] font-sans text-sm leading-[1.3] text-muted"
                            >
                                (group.title.as_str())
                            </h3>
                            <ol class="grid list-none gap-[.12rem]">
                                for item in &group.lessons {
                                    <li>
                                        navigation_link(
                                            href: item.href.to_owned(),
                                            title: &item.title,
                                            class: LESSON_LINK_CLASS,
                                            current: item.href == current_href,
                                            number: Some(item.number)
                                        )
                                    </li>
                                }
                            </ol>
                        </section>
                    }
                )
            </div>
            <details
                class="max-w-lg rounded-lg border border-[#cfc1b6] bg-surface md:hidden"
            >
                <summary
                    class="min-h-11 cursor-pointer px-[.85rem] py-[.65rem] font-semibold text-ink"
                >
                    "Aulas do curso"
                </summary>
                <ol class="list-none px-[.8rem] pb-[.6rem]">
                    for group in groups {
                        for item in &group.lessons {
                            <li>
                                navigation_link(
                                    href: item.href.to_owned(),
                                    title: &item.title,
                                    class: LESSON_LINK_CLASS,
                                    current: item.href == current_href,
                                    number: Some(item.number)
                                )
                            </li>
                        }
                    }
                </ol>
            </details>
        </aside>
    })
}

pub fn lesson_href(groups: &[LessonGroup], number: u8) -> &str {
    groups
        .iter()
        .flat_map(|group| group.lessons.iter())
        .find(|item| item.number == number)
        .map_or("/api-01/project", |item| item.href.as_str())
}

pub fn lesson_title(groups: &[LessonGroup], number: u8) -> &str {
    groups
        .iter()
        .flat_map(|group| group.lessons.iter())
        .find(|item| item.number == number)
        .map_or("Criar o primeiro projeto Rust", |item| item.title.as_str())
}
