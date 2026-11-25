use topcoat::{
    Result,
    context::Cx,
    router::{Slot, layout},
    tailwind,
    view::{View, view},
};

const SOURCE_URL: &str = "https://github.com/amsterdan-vasconcelos/learn-apis-axum";

#[layout("/")]
async fn site_layout(cx: &Cx, slot: Slot<'_>) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <!DOCTYPE html>
        <html lang="pt-BR">
            <head>
                topcoat::metadata::tags()
                <meta name="theme-color" content="#faf9f6">
                <link rel="stylesheet" href=(tailwind::stylesheet!())>
            </head>
            <body class="bg-paper font-sans text-ink">
                <a
                    class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-20 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
                    href="#conteudo"
                >
                    "Ir para o conteúdo"
                </a>
                <header class="border-b border-line bg-paper">
                    <div
                        class="page-width flex min-h-[4.5rem] items-center justify-between gap-4"
                    >
                        <a
                            class="inline-flex items-center gap-3 font-heading text-xl font-bold tracking-tight"
                            href="/"
                        >
                            <span
                                class="grid size-9 place-items-center rounded-lg bg-rust font-mono text-sm text-white"
                                aria-hidden="true"
                            >
                                ">_"
                            </span>
                            <span>
                                "Rust em Prática"
                                <span class="text-rust">"."</span>
                            </span>
                        </a>
                        <a
                            class="rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-catalog"
                            href=(SOURCE_URL)
                            target="_blank"
                            rel="noopener"
                        >
                            "GitHub"
                        </a>
                    </div>
                </header>
                (slot)
                <footer class="mt-12 border-t border-line">
                    <div
                        class="page-width flex flex-wrap items-center justify-between gap-4 py-6"
                    >
                        <a class="font-heading text-lg font-bold" href="/">
                            "Rust em Prática."
                        </a>
                        <a
                            class="text-sm text-muted underline underline-offset-4"
                            href=(SOURCE_URL)
                            target="_blank"
                            rel="noopener"
                        >
                            "Código do projeto no GitHub"
                        </a>
                    </div>
                </footer>
                <script defer="" src="/media/site.js"></script>
            </body>
        </html>
    })
}
