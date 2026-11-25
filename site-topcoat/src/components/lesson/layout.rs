use topcoat::{
    Result,
    context::Cx,
    view::{Child, View, component, view},
};

use crate::components::breadcrumb::{BreadcrumbItem, breadcrumb};

use super::{
    navigation::{LessonGroup, lesson_navigation},
    outline::{OutlineItem, page_outline},
    pagination::lesson_pagination,
};

const BREADCRUMBS: &[BreadcrumbItem] = &[
    BreadcrumbItem {
        label: "Início",
        href: Some("/"),
    },
    BreadcrumbItem {
        label: "Axum",
        href: Some("/axum/"),
    },
    BreadcrumbItem {
        label: "API 01",
        href: None,
    },
];

#[component]
pub async fn lesson_layout(
    cx: &Cx,
    number: u8,
    href: &str,
    groups: &[LessonGroup],
    outline: &[OutlineItem],
    #[default] child: Child<'_>,
) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <div class="page-width pt-4 pb-[2.4rem] sm:pt-[1.55rem] sm:pb-16">
            breadcrumb(items: BREADCRUMBS)
            <div
                class="grid grid-cols-1 items-start gap-x-[clamp(1.65rem,3.25vw,3.85rem)] gap-y-[1.35rem] md:grid-cols-[13.8rem_minmax(0,1fr)] lg:grid-cols-[14.75rem_minmax(0,1fr)_9rem]"
            >
                lesson_navigation(current_href: href, groups: groups)
                page_outline(items: outline)
                <main
                    id="conteudo"
                    tabindex="-1"
                    class="max-w-[54rem] min-w-0 md:col-start-2 md:row-start-2 lg:row-start-1"
                >
                    (child)
                    lesson_pagination(number: number, groups: groups)
                </main>
            </div>
        </div>
    })
}
