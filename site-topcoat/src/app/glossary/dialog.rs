use topcoat::{
    Result,
    context::Cx,
    runtime::{Signal, expr},
    view::{View, attributes, component, view},
};

use super::entry::GlossaryEntry;
use crate::{
    components::{
        code::code,
        ui::dialog::{dialog, dialog_content},
    },
    content::{inline::inline_markdown, markdown::render_markdown},
};

#[component]
pub async fn glossary_dialog(
    cx: &Cx,
    entry: GlossaryEntry,
    open: Signal<bool>,
) -> Result<impl View> {
    let close_on_keydown = open.clone();
    let close_button = open.clone();
    let open_state = expr!(open.get());

    Ok(view! {
        dialog(
            open: open_state,
            attrs: attributes! {
                aria-label=(format!("Glossário: {}", entry.label))
                @keydown=$(move |event: topcoat::runtime::Event| {
                    if event.key == "Escape" {
                        close_on_keydown.toggle();
                    }
                })
            },
            dialog_content(
                attrs: attributes! {
                    class="[&]:max-h-[min(82vh,52rem)] [&]:max-w-2xl [&]:overflow-y-auto [&]:rounded-2xl [&]:border-line [&]:bg-surface [&]:p-0 [&]:text-ink [&]:shadow-xl"
                },
                <div class="grid gap-5 p-6 sm:p-7">
                    <header class="flex items-start justify-between gap-4">
                        <div>
                            <p class="eyebrow">"GLOSSÁRIO RUST"</p>
                            <h2 class="mt-2 text-2xl font-bold tracking-tight">
                                (&entry.label)
                            </h2>
                        </div>
                        <button
                            @click=$(move |_event| close_button.toggle())
                            class="grid size-9 place-items-center rounded-lg border border-line text-xl hover:bg-catalog"
                            aria-label="Fechar glossário"
                            type="button"
                        >
                            "×"
                        </button>
                    </header>
                    <p class="leading-relaxed text-muted">
                        inline_markdown(source: &entry.description)
                    </p>
                    <section class="grid gap-3" aria-label="Exemplo">
                        <h3 class="text-lg font-bold">"Exemplo"</h3>
                        render_markdown(blocks: &entry.example)
                    </section>
                    if !entry.steps.is_empty() {
                        <ol
                            class="grid list-decimal gap-3 pl-5 leading-relaxed text-muted"
                        >
                            for step in &entry.steps {
                                <li>inline_markdown(source: step)</li>
                            }
                        </ol>
                    }
                    if let Some(implementation) = &entry.implementation {
                        <section class="grid gap-3 border-t border-line pt-5">
                            <h3 class="text-lg font-bold">(&implementation.title)</h3>
                            code(
                                label: &implementation.title,
                                language: "rust",
                                source: &implementation.code
                            )
                            <p class="leading-relaxed text-muted">
                                inline_markdown(source: &implementation.description)
                            </p>
                            <a
                                class="text-sm font-semibold text-rust-deep underline underline-offset-4"
                                href=(&implementation.source)
                                target="_blank"
                                rel="noopener"
                            >
                                "Código-fonte de "
                                (&implementation.title)
                            </a>
                        </section>
                    }
                    if !entry.references.is_empty() {
                        <section class="grid gap-2 border-t border-line pt-5">
                            <h3 class="font-bold">"Referências"</h3>
                            <ul class="grid list-disc gap-1 pl-5 text-sm text-muted">
                                for reference in &entry.references {
                                    <li>
                                        <a
                                            class="underline underline-offset-4 hover:text-rust-deep"
                                            href=(&reference.href)
                                            target="_blank"
                                            rel="noopener"
                                        >
                                            (&reference.label)
                                        </a>
                                    </li>
                                }
                            </ul>
                        </section>
                    }
                </div>
            )
        )
    })
}
