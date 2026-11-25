use topcoat::{
    Result,
    context::Cx,
    view::{View, component, view},
};

#[component]
pub async fn code(cx: &Cx, label: &str, language: &str, source: &str) -> Result<impl View> {
    let _ = cx;
    let line_count = source.trim_end_matches('\n').lines().count().max(1);
    Ok(view! {
        <figure
            class="w-full min-w-0 overflow-hidden rounded-[.875rem] border border-editor-line bg-editor text-editor-text"
        >
            <figcaption
                class="flex min-h-14 flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-editor-line bg-editor-bar px-3 py-2.5 min-[34.0625rem]:pr-3.5 min-[34.0625rem]:pl-4"
            >
                <div
                    class="flex min-w-0 items-baseline gap-2.5 font-mono text-sm font-semibold wrap-anywhere"
                >
                    <span
                        class="shrink-0 font-bold text-editor-accent"
                        aria-hidden="true"
                    >
                        if language == "bash" {
                            ">_"
                        } else {
                            "{ }"
                        }
                    </span>
                    <span>(label)</span>
                </div>
                <button
                    class="ms-auto inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md border border-[#655950] px-2.5 py-1 text-sm hover:border-editor-accent hover:text-editor-accent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-editor-accent"
                    type="button"
                >
                    "Copiar código"
                </button>
            </figcaption>
            <div
                class="max-h-[31.5rem] overflow-auto scheme-dark font-mono text-sm leading-[1.65] text-editor-text"
            >
                <div class="flex min-w-max py-3.5">
                    <div
                        class="sticky start-0 w-10 shrink-0 border-r border-editor-line bg-editor pe-2 text-end text-[#aca098] tabular-nums select-none"
                        aria-hidden="true"
                    >
                        for line in 1..=line_count {
                            <div>(line)</div>
                        }
                    </div>
                    <pre
                        class="px-3.5 whitespace-pre"
                        aria-label=(format!("Código {language}"))
                    >
                        <code>(source)</code>
                    </pre>
                </div>
            </div>
        </figure>
    })
}
