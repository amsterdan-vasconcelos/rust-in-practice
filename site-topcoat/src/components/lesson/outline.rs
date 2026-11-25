use topcoat::{
    Result,
    context::Cx,
    view::{View, component, view},
};

use super::navigation::{navigation_link, navigation_section};

#[derive(Clone)]
pub struct OutlineItem {
    pub id: String,
    pub title: String,
}

#[component]
pub async fn page_outline(cx: &Cx, items: &[OutlineItem]) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <aside
            class="min-w-0 rounded-lg border border-line px-4 py-[.8rem] md:col-start-2 md:row-start-1 lg:sticky lg:top-4 lg:col-start-3 lg:rounded-none lg:border-0 lg:border-l lg:py-0 lg:pr-0 lg:pl-[.95rem]"
        >
            navigation_section(
                title: "Nesta aula",
                aria_label: "Seções da aula",
                class: "lg:max-h-[calc(100vh-2rem)] lg:overflow-auto lg:pt-4",
                heading_class: "mb-2 text-[1.06rem] font-[740] tracking-[-.025em] lg:mb-[.8rem]",
                <ol class="grid gap-2 border-l border-line pl-3 text-sm text-muted">
                    for item in items {
                        <li>
                            navigation_link(
                                href: format!("#{}", item.id),
                                title: &item.title,
                                class: "hover:text-rust-deep",
                                current: false,
                                number: None
                            )
                        </li>
                    }
                </ol>
            )
        </aside>
    })
}
