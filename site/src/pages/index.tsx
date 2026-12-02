import { Button } from "~/components/ui/button"
import { CatalogCards, type CatalogItem } from "../components/CatalogCards"
import { coursePath as traitsPath, courseTitle as traitsTitle } from "./traits/manifest"
import { usePageMetadata } from "../usePageMetadata"

const courses = [
  {
    status: "coming-soon",
    title: "Aprendendo Rust",
    description: "Estude os fundamentos da linguagem acompanhando o Rust Book, com exemplos para praticar cada conceito.",
  },
  {
    status: "available",
    title: "Aprendendo Axum",
    description: "Construa APIs em Rust, das primeiras regras de negócio até rotas com banco de dados e autenticação.",
    link: { href: "/axum/", action: "Abrir curso de Axum" },
  },
  {
    status: "available",
    title: traitsTitle,
    description: "Estude contratos e composição em 10 aulas, com exemplos de Rust aplicados a backends.",
    link: { href: traitsPath, action: "Abrir curso de traits" },
  },
  {
    status: "coming-soon",
    title: "Aprendendo GPUI",
    description: "Crie interfaces gráficas em Rust e aprenda a montar telas, organizar componentes e lidar com interações.",
  },
] satisfies readonly CatalogItem[]

export default function Home() {
  usePageMetadata(
    "Rust em Prática — Cursos de Rust",
    "Cursos de Rust. Estude traits e composição ou construa APIs com Axum. A trilha de GPUI está em preparação.",
  )

  return (
    <main id="conteudo" tabindex="-1">
      <section
        class="page-width grid grid-cols-1 items-center gap-5 pt-[2.15rem] pb-8 sm:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] sm:gap-[1.4rem] sm:pt-10 sm:pb-12 md:min-h-[570px] md:gap-[clamp(2rem,6.5vw,7rem)] md:pt-[3.4rem] md:pb-[4.2rem]"
        aria-labelledby="home-title"
      >
        <div class="sm:py-[1.1rem]">
          <p class="eyebrow flex items-center gap-3 before:h-0.5 before:w-6 before:shrink-0 before:bg-rust">Cursos de Rust</p>
          <h1
            class="mt-3 text-[clamp(2.65rem,11.3vw,4.15rem)] leading-[.99] font-extrabold tracking-[-.077em] sm:mt-[1.2rem] sm:text-[clamp(3.35rem,6.15vw,6.25rem)]"
            id="home-title"
          >
            Aprenda Rust <span class="block text-rust">na prática.</span>
          </h1>
          <p class="mt-4 max-w-[31rem] text-base leading-[1.65] text-muted sm:mt-[1.6rem] sm:text-[clamp(1.05rem,1.45vw,1.25rem)]">
            Estude a linguagem e aplique o que aprendeu em projetos, de APIs com Axum a interfaces gráficas com GPUI.
          </p>
          <div class="mt-[1.1rem] flex flex-wrap gap-[.65rem] sm:mt-[1.65rem]">
            <Button
              variant={null} size={null}
              class="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-transparent bg-rust-button px-4 py-[.7rem] text-[.95rem] font-[670] text-white hover:bg-rust-button-hover"
              as="a" href="/axum/"
            >
              Começar com Axum
            </Button>
            <Button
              variant={null} size={null}
              class="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-line bg-surface px-4 py-[.7rem] text-[.95rem] font-[670] hover:bg-catalog"
              as="a" href="#cursos"
            >
              Ver cursos
            </Button>
          </div>
        </div>
        <div class="relative isolate aspect-[1.32] w-full min-w-0 overflow-hidden rounded-[15px_15px_15px_2px] bg-[#25201b] shadow-[0_22px_48px_-30px_#3d261d8c] sm:aspect-[1.12] sm:min-h-[335px] sm:rounded-[22px_22px_22px_2px] md:min-h-[415px]">
          <img class="size-full object-cover object-[50%_46%]" src="/engrenagem-rust.webp" alt="" width="1060" height="1325" fetchpriority="high" />
          <div
            class="absolute bottom-[clamp(.8rem,2vw,1.75rem)] left-[clamp(.8rem,2vw,1.75rem)] max-w-[calc(100%-1.6rem)] rounded-[10px] border border-sample-line bg-sample text-sample-text shadow-[0_14px_30px_#0a08067a]"
            aria-hidden="true"
          >
            <div class="flex items-center gap-[.55rem] border-b border-[#493d32] px-[.8rem] py-[.52rem] font-mono text-[.8125rem] leading-[1.4] text-[#d9c5b6]">
              <span class="size-[7px] rounded-full bg-[#ea976f]" /> main.rs
            </div>
            <pre class="overflow-auto px-[.82rem] pt-[.62rem] pb-3 font-mono text-[clamp(.69rem,1.2vw,.88rem)] leading-[1.6]"><code><span class="text-[#ec9a89]">fn</span> <span class="text-[#eed2a8]">main</span>() {"{"}{"\n"}{"    "}<span class="text-[#f7bd78]">println!</span>(<span class="text-[#b6d8a7]">"Hello, world!"</span>);{"\n"}{"}"}</code></pre>
          </div>
        </div>
      </section>

      <section class="border-t border-line bg-catalog pt-[2.3rem] pb-11 sm:pt-[3.1rem] sm:pb-[4.65rem]" id="cursos" aria-labelledby="courses-title">
        <div class="page-width">
          <h2 class="mb-7 text-[clamp(2.35rem,4vw,3.8rem)] tracking-[-.062em]" id="courses-title">Cursos</h2>
          <CatalogCards items={courses} kind="courses" />
        </div>
      </section>
    </main>
  )
}
