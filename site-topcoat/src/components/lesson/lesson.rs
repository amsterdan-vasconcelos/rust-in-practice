use topcoat::{
    Result,
    context::Cx,
    view::{Child, View, component, view},
};

#[component]
pub async fn lesson(cx: &Cx, #[default] child: Child<'_>) -> Result<impl View> {
    let _ = cx;
    Ok(view! { <article aria-labelledby="lesson-title">(child)</article> })
}

#[component]
pub async fn lesson_title(cx: &Cx, number: u8, total: u8, title: &str) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <header class="mb-[1.12rem] sm:mb-6 sm:pt-[.65rem]">
            <p class="eyebrow">
                "Aula "
                (format!("{number:02}"))
                " de "
                (total)
            </p>
            <h1
                class="mt-[.7rem] max-w-[18ch] text-[clamp(2.15rem,9vw,3.5rem)] leading-[1.015] font-extrabold tracking-[-.068em] wrap-anywhere sm:text-[clamp(2.7rem,5.1vw,4.6rem)]"
                id="lesson-title"
            >
                (title)
            </h1>
        </header>
    })
}

#[component]
pub async fn lesson_description(cx: &Cx, items: &[String]) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <section
            class="grid scroll-mt-4 gap-[.6rem] rounded-xl border border-[#e0c8ba] bg-[#fcf1e9] p-[.95rem] sm:px-[1.35rem] sm:py-[1.12rem]"
            aria-labelledby="objectives-title"
        >
            <h2 class="text-[1.32rem] tracking-[-.035em]" id="objectives-title">
                "O que você vai fazer"
            </h2>
            <ul
                class="grid list-disc gap-[.3rem] ps-[1.35rem] text-[.95rem] leading-[1.5] marker:text-rust"
            >
                for item in items {
                    <li>(item)</li>
                }
            </ul>
        </section>
    })
}

#[component]
pub async fn lesson_body(cx: &Cx, #[default] child: Child<'_>) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <div
            class="inline-code mt-[1.8rem] grid min-w-0 gap-[1.17rem] leading-[1.72] wrap-anywhere text-[#3b342e] [&>section+section]:pt-[.6rem] [&_a]:text-rust-deep [&_a]:underline [&_a]:underline-offset-[.19em] [&_a:hover]:decoration-[.15em] [&_li+li]:mt-[.22rem] [&_ol]:list-decimal [&_ol]:ps-[1.35rem] [&_ul]:list-disc [&_ul]:ps-[1.35rem]"
        >
            (child)
        </div>
    })
}

#[component]
pub async fn lesson_chapter(
    cx: &Cx,
    id: &str,
    title: &str,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <section class="grid min-w-0 gap-[.95rem]" aria-labelledby=(id)>
            <h2 class="scroll-mt-4 text-[2rem] tracking-[-.045em] text-ink" id=(id)>
                (title)
            </h2>
            (child)
        </section>
    })
}

#[component]
pub async fn lesson_subchapter(
    cx: &Cx,
    id: &str,
    title: &str,
    #[default] child: Child<'_>,
) -> Result<impl View> {
    let _ = cx;
    let code_title = title.starts_with("src/") || title == "Cargo.toml";
    Ok(view! {
        <section class="grid min-w-0 gap-[.95rem]" aria-labelledby=(id)>
            <h3 class="scroll-mt-4 text-[1.26rem] tracking-[-.021em] text-ink" id=(id)>
                if code_title {
                    <code>(title)</code>
                } else {
                    (title)
                }
            </h3>
            (child)
        </section>
    })
}
