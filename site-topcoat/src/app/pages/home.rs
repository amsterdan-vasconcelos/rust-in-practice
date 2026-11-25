use topcoat::{
    Result,
    context::Cx,
    router::page,
    view::{View, view},
};

use crate::components::catalog::course_card;
use crate::components::ui::button::{ButtonSize, ButtonVariant, button_variants};

#[page(
    "/",
    with(topcoat::metadata::Metadata::new()
        .title("Rust em Prática — Cursos de Rust")
        .description(
            "Cursos práticos de Rust, Axum e egui. A trilha de Axum já está disponível para começar.",
        ))
)]
async fn home(cx: &Cx) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <main id="conteudo" tabindex="-1">
            <section
                class="page-width grid items-center gap-8 py-10 sm:grid-cols-2 sm:py-16 lg:gap-20"
            >
                <div>
                    <p class="eyebrow">"CURSOS DE RUST"</p>
                    <h1
                        class="mt-4 max-w-[12ch] text-5xl leading-[.98] font-extrabold tracking-[-.07em] sm:text-7xl"
                    >
                        "Aprenda Rust "
                        <span class="text-rust">"na prática."</span>
                    </h1>
                    <p class="mt-6 max-w-lg text-lg leading-relaxed text-muted">
                        "Estude a linguagem e aplique o que aprendeu em projetos, de APIs com Axum a interfaces gráficas com egui."
                    </p>
                    <div class="mt-7 flex flex-wrap gap-3">
                        <a
                            class=(button_variants(
                                ButtonVariant::Primary,
                                ButtonSize::Lg,
                            ))
                            href="/axum/"
                        >
                            "Começar com Axum"
                        </a>
                        <a
                            class=(button_variants(
                                ButtonVariant::Outline,
                                ButtonSize::Lg,
                            ))
                            href="#cursos"
                        >
                            "Ver cursos"
                        </a>
                    </div>
                </div>
                <div
                    class="relative aspect-[1.2] overflow-hidden rounded-2xl bg-[#25201b] shadow-xl"
                >
                    <img
                        class="size-full object-cover"
                        src="/media/engrenagem-rust.webp"
                        alt=""
                        width="1060"
                        height="1325"
                    >
                    <div
                        class="absolute bottom-5 left-5 rounded-lg border border-sample-line bg-sample text-sample-text shadow-xl"
                    >
                        <div
                            class="border-b border-sample-line px-4 py-2 font-mono text-xs text-[#d9c5b6]"
                        >
                            "●  main.rs"
                        </div>
                        <pre class="px-4 py-3 font-mono text-sm leading-relaxed">
                            <code>
                                "fn main() {\n    println!(\"Hello, world!\");\n}"
                            </code>
                        </pre>
                    </div>
                </div>
            </section>
            <section class="border-t border-line bg-catalog py-12 sm:py-16" id="cursos">
                <div class="page-width">
                    <h2 class="mb-7 text-4xl font-bold tracking-tight sm:text-5xl">
                        "Cursos"
                    </h2>
                    <div class="grid gap-4 md:grid-cols-3">
                        course_card(
                            title: "Aprendendo Rust",
                            description: "Estude os fundamentos da linguagem acompanhando o Rust Book, com exemplos para praticar cada conceito.",
                            href: None
                        )
                        course_card(
                            title: "Aprendendo Axum",
                            description: "Construa APIs em Rust, das primeiras regras de negócio até rotas com banco de dados e autenticação.",
                            href: Some("/axum/")
                        )
                        course_card(
                            title: "Aprendendo egui",
                            description: "Crie interfaces gráficas em Rust e aprenda a montar telas, organizar componentes e lidar com interações.",
                            href: None
                        )
                    </div>
                </div>
            </section>
        </main>
    })
}
