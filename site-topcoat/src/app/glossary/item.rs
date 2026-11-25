use topcoat::{
    Result,
    context::Cx,
    runtime::signal,
    view::{View, component, view},
};

use super::dialog::glossary_dialog;
use super::registry::GlossaryTerm;

#[component]
pub async fn glossary_item(cx: &Cx, term: GlossaryTerm) -> Result<impl View> {
    let entry = term.entry();
    let open = signal(cx, || false);
    let open_from_click = open.clone();
    let close_on_escape = open.clone();
    Ok(view! {
        <li>
            <button
                @click=$(move |_event| open_from_click.toggle())
                @keydown=$(move |event: topcoat::runtime::Event| {
                    if event.key == "Escape" {
                        close_on_escape.toggle();
                    }
                })
                type="button"
                class="min-h-8 rounded-sm px-[.35rem] py-1 font-[620] wrap-anywhere text-rust-deep underline decoration-dotted underline-offset-[.2em] hover:bg-rust-tint"
            >
                (&entry.label)
            </button>
            glossary_dialog(entry: entry.clone(), open: open)
        </li>
    })
}
