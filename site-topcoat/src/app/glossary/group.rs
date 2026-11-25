use topcoat::{
    Result,
    context::Cx,
    view::{Child, View, component, view},
};

#[component]
pub async fn glossary_group(cx: &Cx, #[default] child: Child<'_>) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <section class="grid gap-2" aria-label="Glossário do tópico">
            <div
                data-slot="separator"
                role="none"
                data-orientation="horizontal"
                class="h-px bg-line"
            ></div>
            <div
                class="flex flex-wrap items-center gap-x-[.4rem] gap-y-[.2rem] text-sm text-muted"
            >
                <h3 class="font-[650]">"Glossário"</h3>
                <ul
                    class="flex list-none flex-wrap items-center gap-x-[.4rem] gap-y-[.2rem]"
                >
                    (child)
                </ul>
            </div>
        </section>
    })
}
