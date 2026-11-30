import { useLocation } from "@solidjs/router"
import { createMemo, For, Match, NoHydration, Show, Switch } from "solid-js"
import { Button } from "~/components/ui/button"
import { Card } from "~/components/ui/card"
import { SidebarHeader, SidebarMenu, SidebarMenuItem } from "~/components/ui/sidebar"
import { Glossary } from "../../components/glossary/Glossary"
import { Sidebar } from "../../components/Sidebar"
import { Chapter as LessonSection, Lesson, LessonNumber } from "../../components/lesson/Lesson"
import { ReadingLayout } from "../../components/lesson/LessonLayout"
import { LessonPagination } from "../../components/lesson/LessonPagination"
import { useActiveSection } from "../../components/lesson/PageOutline"
import { usePageMetadata } from "../../usePageMetadata"
import { courseLessons, courseGlossary, technicalReferences } from "./content"
import { ComparisonTable, FlowDiagram, Inline, RustExample, Sources } from "./Editorial"
import { article, lessons, coursePath, courseTitle } from "./manifest"
import { useLastLesson } from "./reading-state"
import { CourseSearch } from "./Search"

type CourseLesson = (typeof courseLessons)[number]

const control = "inline-flex min-h-10 items-center rounded-md border border-line bg-surface px-3 py-1.5 text-sm font-[650] text-ink hover:bg-catalog"
const textLink = "text-rust-deep underline underline-offset-3"
const contents = [
  { id: "sumario", title: "Sumário" },
  { id: "busca-titulo", title: "Busca no curso" },
  { id: "glossario", title: "Glossário do curso" },
  { id: "fontes", title: "Fontes e adaptações" },
]

function LessonLinks(props: {
  current?: string
  close?: () => void
}) {
  return (
    <nav aria-label="Aulas do curso">
      <SidebarMenu class="grid list-none gap-1">
        <For each={lessons}>{(lesson) => (
          <SidebarMenuItem>
            <a
              href={lesson.href}
              aria-current={props.current === lesson.href ? "page" : undefined}
              data-scroll-item={lesson.href}
              class="flex items-baseline gap-2 rounded-md border-s-2 border-transparent px-2 py-2 text-sm leading-snug text-muted hover:bg-catalog hover:text-ink focus-visible:outline-offset-[-2px] aria-[current=page]:border-rust aria-[current=page]:bg-rust-tint aria-[current=page]:font-[660] aria-[current=page]:text-rust-deep"
              onClick={(event) => {
                if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                  props.close?.()
                }
              }}
            >
              <span class="shrink-0 font-mono text-[.8rem] text-rust-deep" aria-hidden="true">
                {String(lesson.number).padStart(2, "0")}
              </span>
              <span>{lesson.title}</span>
            </a>
          </SidebarMenuItem>
        )}</For>
      </SidebarMenu>
    </nav>
  )
}

function CourseSidebar(props: { current?: string }) {
  return (
    <>
      <div class="[@media(scripting:none)]:hidden">
        <Sidebar label="Aulas do curso" activeItem={props.current}>
          {(close) => (
            <>
              <SidebarHeader data-scroll-header class="sticky top-0 z-10 grid gap-2 border-b border-line bg-surface p-4">
                <a href={coursePath} onClick={close} class="w-fit font-heading text-xl font-[740] tracking-tight text-ink hover:text-rust-deep">{courseTitle}</a>
                <a class={textLink + " w-fit text-sm"} href={coursePath + "#busca"} onClick={close}>Busca e glossário</a>
                <a class={textLink + " w-fit text-sm"} href={article.href}>Ler o artigo original</a>
              </SidebarHeader>
              <div class="p-3">
                <LessonLinks current={props.current} close={close} />
              </div>
            </>
          )}
        </Sidebar>
      </div>
      <NoHydration>
        <noscript>
          <details class="rounded-md border border-line bg-surface p-3">
            <summary class="cursor-pointer font-[650]">Aulas do curso</summary>
            <LessonLinks current={props.current} />
          </details>
        </noscript>
      </NoHydration>
    </>
  )
}

function Overview(props: { last?: string }) {
  const lastLesson = () => lessons.find((lesson) => lesson.slug === props.last)

  return (
    <div class="grid max-w-[52rem] gap-8 sm:gap-10">
      <header class="grid gap-3">
        <h1 class="text-[clamp(2.5rem,7vw,4.6rem)] font-[790] tracking-[-.06em]">{courseTitle}</h1>
        <p class="text-xl font-[620] text-ink">Por que uma mesma função em Rust consegue avisar o cliente por e-mail ou SMS?</p>
        <p class="max-w-[68ch] leading-relaxed text-muted">Vamos partir desse pedido aprovado e acompanhar o código à medida que a loja ganha novos canais, produtos e formas de guardar dados. As dez aulas deste guia independente se inspiram em <a class={textLink} href={article.href}><cite>Thinking in Traits</cite></a>, de Matthias Endler, publicado no corrode.dev.</p>
      </header>
      <nav aria-label="Seções do guia" class="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <For each={contents}>{(item) => <a href={"#" + item.id} class={textLink}>{item.title}</a>}</For>
      </nav>
      <section id="sumario" aria-labelledby="sumario-titulo" class="grid gap-3">
        <h2 id="sumario-titulo" class="text-2xl tracking-tight">Sumário</h2>
        <Show when={lastLesson()}>
          {(lesson) => <Button as="a" href={lesson().href} variant="outline" class={control + " h-auto w-fit whitespace-normal"}>Retomar aula {lesson().number} · {lesson().title}</Button>}
        </Show>
        <ol class="grid list-none divide-y divide-line border-y border-line">
          <For each={courseLessons}>{(lesson) => (
            <li class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 py-3">
              <span class="font-mono text-sm leading-6 text-rust-deep" aria-hidden="true">{String(lesson.number).padStart(2, "0")}</span>
              <div>
                <a class="font-[650] text-ink hover:text-rust-deep hover:underline" href={lesson.href}>{lesson.title}</a>
                <p class="mt-1 text-sm leading-relaxed text-muted">{lesson.description}</p>
              </div>
            </li>
          )}</For>
        </ol>
      </section>
      <CourseSearch />
      <section id="glossario" aria-labelledby="glossario-titulo" class="grid gap-3">
        <h2 id="glossario-titulo" class="text-2xl tracking-tight">Glossário do curso</h2>
        <ul class="flex list-none flex-wrap gap-2">
          <For each={courseGlossary}>{({ term, href }) => (
            <li><a class="inline-block rounded-md border border-line bg-surface px-2.5 py-1.5 text-sm text-rust-deep hover:bg-rust-tint" href={href}>{term}</a></li>
          )}</For>
        </ul>
      </section>
      <section id="fontes" aria-labelledby="fontes-titulo" class="grid gap-3 border-t border-line pt-6">
        <h2 id="fontes-titulo" class="text-2xl tracking-tight">Fontes e adaptações</h2>
        <p class="max-w-[68ch] leading-relaxed text-muted">A explicação de como <code>collect()</code> muda com o tipo de destino e as ideias sobre contratos e composição partem do artigo de Matthias Endler. A sequência em dez aulas, os diagramas e as situações de notificações, pagamentos, repositórios e produtos foram preparados para este guia. As referências técnicas detalham as regras de Rust que aparecem nos exemplos.</p>
        <Sources references={[article, ...technicalReferences]} />
        <p class="text-sm text-muted">Programas conferidos com Rust estável 1.100.0, edição 2024. Os recortes mostram os trechos discutidos na aula. Os exemplos que falham de propósito indicam o diagnóstico esperado.</p>
      </section>
    </div>
  )
}

function LessonLinksPager(props: { lesson: CourseLesson }) {
  const previous = () => lessons[props.lesson.number - 2]
  const next = () => lessons[props.lesson.number]
  return (
    <LessonPagination
      previous={previous() && { href: previous().href, title: previous().title, caption: "Aula anterior" }}
      next={next()
        ? { href: next().href, title: next().title, caption: "Próxima aula" }
        : { href: coursePath + "#sumario", title: "Voltar ao sumário", caption: courseTitle }}
    />
  )
}

function LessonReading(props: {
  lesson: CourseLesson
  getContent: () => HTMLElement
}) {
  const activeSection = useActiveSection(() => props.lesson.sections, props.getContent)

  return (
    <Lesson>
      <div class="grid max-w-[52rem] gap-7">
        <header class="grid gap-3">
          <LessonNumber number={props.lesson.number} total={lessons.length} />
          <h1 id="lesson-title" class="text-[clamp(2.2rem,6.75vw,4.1rem)] font-[780] tracking-[-.055em] wrap-anywhere">{props.lesson.title}</h1>
          <p class="max-w-[68ch] text-lg leading-relaxed text-muted">{props.lesson.description}</p>
        </header>
        <Card class="rounded-lg border border-line bg-surface p-4">
          <nav aria-label="Seções da aula" class="grid gap-2">
            <h2 class="text-base">Nesta aula</h2>
            <ul class="grid list-none gap-2">
              <For each={props.lesson.sections}>{(section) => (
                <li><a href={"#" + section.id} class={textLink + " text-sm aria-[current=location]:font-bold"} aria-current={activeSection() === section.id ? "location" : undefined}>{section.title}</a></li>
              )}</For>
            </ul>
          </nav>
        </Card>
        <div class="inline-code grid min-w-0 gap-8 leading-[1.72] wrap-anywhere text-ink">
          <For each={props.lesson.sections}>{(section, index) => (
            <LessonSection id={section.id} title={section.title}>
              <For each={section.blocks}>{(block) => (
                <Switch>
                  <Match when={typeof block === "string" ? block : undefined}>
                    {(paragraph) => <p class="max-w-[72ch]"><Inline text={paragraph()} /></p>}
                  </Match>
                  <Match when={typeof block !== "string" && block.kind === "diagram" ? block : undefined}>
                    {(diagram) => <FlowDiagram diagram={diagram()} />}
                  </Match>
                  <Match when={typeof block !== "string" && block.kind === "table" ? block : undefined}>
                    {(table) => <ComparisonTable table={table()} />}
                  </Match>
                  <Match when={typeof block !== "string" && block.kind !== "diagram" && block.kind !== "table" ? block : undefined}>
                    {(example) => <RustExample example={example()} />}
                  </Match>
                </Switch>
              )}</For>
              <Show when={section.references}><Sources references={section.references!} /></Show>
              <Show when={index() === props.lesson.sections.length - 1 && props.lesson.glossary.length}>
                <Glossary terms={props.lesson.glossary} />
              </Show>
            </LessonSection>
          )}</For>
        </div>
        <LessonLinksPager lesson={props.lesson} />
        <p class="border-t border-line pt-4 text-sm leading-relaxed text-muted">
          Guia independente inspirado em <a class={textLink} href={article.href}><cite>Thinking in Traits</cite>, de Matthias Endler</a>. <a class={textLink} href={coursePath + "#fontes"}>Fontes e adaptações</a>
        </p>
      </div>
    </Lesson>
  )
}

export default function TraitsCoursePage() {
  const location = useLocation()
  const lesson = createMemo(() => courseLessons.find((entry) => entry.href === location.pathname.replace(/\/$/, "")))
  const lastLesson = useLastLesson(() => lesson()?.slug)

  usePageMetadata(
    lesson() ? lesson()!.title + " · " + courseTitle : courseTitle + " · Rust em Prática",
    lesson()?.description ?? "Guia em dez aulas sobre contratos, composição e decisões de design em Rust.",
  )

  return (
    <div data-traits-lesson={lesson() ? "" : undefined}>
      <ReadingLayout sidebar={() => <CourseSidebar current={lesson()?.href} />}>
        {(content) => (
          <Show when={lesson()} keyed fallback={<Overview last={lastLesson()} />}>
            {(current) => <LessonReading lesson={current} getContent={content} />}
          </Show>
        )}
      </ReadingLayout>
    </div>
  )
}
