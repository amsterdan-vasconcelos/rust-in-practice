use topcoat::{
    Result,
    context::Cx,
    view::{View, component, view},
};

#[derive(Clone, Copy)]
pub struct BreadcrumbItem {
    pub label: &'static str,
    pub href: Option<&'static str>,
}

#[component]
pub async fn breadcrumb(cx: &Cx, items: &[BreadcrumbItem]) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <nav
            class="mb-[.85rem] text-[.9rem] text-muted sm:mb-[1.45rem]"
            aria-label="Localização"
        >
            <ol
                class="flex list-none flex-wrap items-center gap-x-[.7rem] gap-y-[.55rem]"
            >
                for (index, item) in items.iter().enumerate() {
                    <li class="flex items-center gap-[.7rem]">
                        if index > 0 {
                            <span
                                class="text-[1.13rem] leading-none"
                                aria-hidden="true"
                            >
                                "›"
                            </span>
                        }
                        if let Some(href) = item.href {
                            <a class="underline underline-offset-[.24em]" href=(href)>
                                (item.label)
                            </a>
                        } else {
                            <span class="font-[650] text-ink" aria-current="page">
                                (item.label)
                            </span>
                        }
                    </li>
                }
            </ol>
        </nav>
    })
}
