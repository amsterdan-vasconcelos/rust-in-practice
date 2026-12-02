import { Breadcrumb } from "../../components/Breadcrumb"
import { CatalogCards, type CatalogItem } from "../../components/CatalogCards"
import { ScrollRegion } from "../../components/ScrollRegion"
import { usePageMetadata } from "../../usePageMetadata"
import { courseTitle as api01Title, lessons as api01Lessons } from "./api_01/course"
import { courseTitle as api02Title, lessons as api02Lessons } from "./api_02/course"
import { courseTitle as api03Title, lessons as api03Lessons } from "./api_03/course"

const apis = [
  {
    status: "available",
    label: "API 01",
    title: api01Title,
    description: "Crie, liste, atualize e exclua tarefas com Axum, SQLx e SQLite local. Escreva os testes enquanto constrói cada camada.",
    link: { href: api01Lessons[0].href, action: "Começar a API 01" },
  },
  {
    status: "available",
    label: "API 02",
    title: api02Title,
    description: "Organize tarefas em listas, modele valores com newtypes e pagine as consultas.",
    link: { href: api02Lessons[0].href, action: "Começar a API 02" },
  },
  {
    status: "available",
    label: "API 03",
    title: api03Title,
    description: "Cadastre usuários, autentique sessões com JWT e isole listas e tarefas por conta. Persista os dados com SQLx e SQLite.",
    link: { href: api03Lessons[0].href, action: "Começar a API 03" },
  },
  {
    status: "coming-soon",
    label: "API 04",
    title: "Desempenho do banco",
    description: "Use benchmarks para medir os custos das conexões e das operações no Turso.",
  },
] satisfies readonly CatalogItem[]

const breadcrumbs = [
  { label: "Início", href: "/" },
  { label: "Axum" },
]

export default function AxumCourse() {
  usePageMetadata(
    "Aprendendo Axum — Rust em Prática",
    "Aprenda Axum construindo quatro APIs em Rust. Comece pela API de tarefas, com banco local e testes em cada etapa.",
  )

  return (
    <main id="conteudo" tabindex="-1">
      <div class="page-width pt-4 sm:pt-[1.55rem]">
        <Breadcrumb items={breadcrumbs} />
        <section
          class="grid items-center gap-[clamp(1.6rem,5vw,5rem)] pt-6 pb-[2.65rem] md:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)] md:pt-[2.1rem] md:pb-[3.75rem]"
          aria-labelledby="axum-title"
        >
          <div>
            <h1
              class="text-[clamp(2.55rem,10vw,3.7rem)] leading-none font-extrabold tracking-[-.072em] sm:text-[clamp(3.3rem,6.2vw,5.55rem)]"
              id="axum-title"
            >
              Aprendendo <span class="text-rust">Axum</span>
            </h1>
            <p class="mt-[.85rem] max-w-lg text-base leading-[1.65] text-muted sm:mt-[1.15rem] sm:text-[clamp(1.05rem,1.6vw,1.22rem)]">
              Aprenda a construir APIs HTTP em Rust. Comece com tarefas e avance para listas, autenticação e desempenho do banco.
            </p>
          </div>
          <figure class="w-full min-w-0 max-w-[29rem] rounded-[14px] border border-sample-line bg-sample text-sample-text shadow-[0_18px_36px_-26px_#3d261d9e] md:justify-self-end">
            <figcaption class="flex items-center gap-[.55rem] border-b border-[#493d32] px-4 py-[.8rem] font-mono text-[.8125rem] leading-[1.4] text-[#d9c5b6]">
              <span class="size-[7px] rounded-full bg-[#ea976f]" aria-hidden="true" /> Trecho da primeira rota
            </figcaption>
            <ScrollRegion class="overflow-auto scheme-dark" label="Exemplo da rota de criação de tarefas">
              <pre class="px-4 py-5 font-mono text-[clamp(.82rem,1.22vw,1rem)] leading-[1.7]"><code><span class="text-[#eed2a8]">Router</span>::new(){"\n"}{"    "}.route(<span class="text-[#b6d8a7]">"/tasks"</span>, <span class="text-[#f7bd78]">post</span>(create_task))</code></pre>
            </ScrollRegion>
          </figure>
        </section>
      </div>
      <section class="border-t border-line bg-catalog pt-[2.3rem] pb-11 sm:pt-[3.1rem] sm:pb-[4.65rem]" aria-labelledby="api-list-title">
        <div class="page-width">
          <div class="mb-7 grid items-end gap-[.55rem] md:grid-cols-[1fr_minmax(16rem,24rem)] md:gap-[1.4rem]">
            <h2 class="text-[clamp(2.35rem,4vw,3.8rem)] tracking-[-.062em]" id="api-list-title">As quatro APIs</h2>
            <p class="max-w-[34rem] leading-[1.6] text-muted">Cada API começa em um projeto novo e pode ser construída de forma independente.</p>
          </div>
          <CatalogCards items={apis} kind="apis" />
        </div>
      </section>
    </main>
  )
}
