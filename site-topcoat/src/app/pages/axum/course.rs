use topcoat::{
    Result,
    context::Cx,
    router::page,
    view::{View, view},
};

use crate::components::catalog::api_card;

#[page(
    "/axum/",
    with(topcoat::metadata::Metadata::new()
        .title("Aprendendo Axum — Rust em Prática")
        .description(
            "Aprenda Axum construindo quatro APIs em Rust. Comece pela API de tarefas, com banco local e testes em cada etapa.",
        ))
)]
async fn axum_course(cx: &Cx) -> Result<impl View> {
    let _ = cx;
    Ok(view! {
        <main id="conteudo" tabindex="-1">
            <div class="page-width pt-5">
                <nav class="mb-6 text-sm text-muted" aria-label="Localização">
                    <a class="underline underline-offset-4" href="/">"Início"</a>
                    " › "
                    <span class="font-semibold text-ink" aria-current="page">
                        "Axum"
                    </span>
                </nav>
                <section
                    class="grid items-center gap-8 py-8 md:grid-cols-[1.2fr_.8fr] md:py-12"
                >
                    <div>
                        <h1
                            class="text-5xl font-extrabold tracking-[-.07em] sm:text-7xl"
                        >
                            "Aprendendo "
                            <span class="text-rust">"Axum"</span>
                        </h1>
                        <p class="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                            "Aprenda a construir APIs HTTP em Rust. Comece com tarefas e avance para listas, autenticação e desempenho do banco."
                        </p>
                    </div>
                    <figure
                        class="overflow-hidden rounded-xl border border-sample-line bg-sample text-sample-text"
                    >
                        <figcaption
                            class="border-b border-sample-line px-4 py-3 font-mono text-sm text-[#d9c5b6]"
                        >
                            "Trecho da primeira rota"
                        </figcaption>
                        <pre class="overflow-auto p-5 font-mono leading-relaxed">
                            <code>
                                "Router::new()\n    .route(\"/tasks\", post(create_task))"
                            </code>
                        </pre>
                    </figure>
                </section>
            </div>
            <section class="border-t border-line bg-catalog py-12 sm:py-16">
                <div class="page-width">
                    <div class="mb-7">
                        <h2 class="text-4xl font-bold tracking-tight sm:text-5xl">
                            "As quatro APIs"
                        </h2>
                        <p class="mt-3 max-w-2xl leading-relaxed text-muted">
                            "Cada API começa em um projeto novo. As anteriores dão a base para entender o que entra em cada etapa."
                        </p>
                    </div>
                    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        api_card(
                            label: "API 01",
                            title: "API de tarefas",
                            description: "Crie, liste, atualize e exclua tarefas com Axum e Turso local. Escreva os testes enquanto constrói cada camada.",
                            href: Some("/api-01/project")
                        )
                        api_card(
                            label: "API 02",
                            title: "Listas e tarefas",
                            description: "Organize tarefas em listas, modele valores com newtypes e pagine as consultas.",
                            href: None
                        )
                        api_card(
                            label: "API 03",
                            title: "Autenticação e configuração",
                            description: "Cadastre usuários, proteja as rotas com JWT e separe os dados por conta.",
                            href: None
                        )
                        api_card(
                            label: "API 04",
                            title: "Desempenho do banco",
                            description: "Use benchmarks para medir os custos das conexões e das operações no Turso.",
                            href: None
                        )
                    </div>
                </div>
            </section>
        </main>
    })
}
