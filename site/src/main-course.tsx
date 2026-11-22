import { createSignal, For, Show } from "solid-js"
import { render } from "@solidjs/web"
import { SiteFrame } from "./SiteFrame"
import { CodeBlock, CodeEditor } from "./CodeEditor"
import { glossary, type GlossaryEntry } from "./glossary"
import course from "./generated/course.json"
import "./styles.css"

const lessons = course.lessons
const slug = new URLSearchParams(location.search).get("aula")
const lesson = lessons.find((entry) => entry.slug === slug) ?? lessons[0]
const previous = lessons[lesson.order - 1]
const next = lessons[lesson.order + 1]
const groups = [
  { title: "Fundamentos", lessons: lessons.slice(0, 4) },
  { title: "Banco e serviços", lessons: lessons.slice(4, 6) },
  { title: "HTTP e revisão", lessons: lessons.slice(6) },
]
const lessonHref = (slug: string) => "/api-01/?aula=" + encodeURIComponent(slug)

document.title = lesson.title + " · API 01 · Rust em Prática"

function CoursePage() {
  const [term, setTerm] = createSignal<GlossaryEntry>()
  let dialog!: HTMLDialogElement
  let opener: HTMLButtonElement | undefined

  function openGlossary(event: MouseEvent) {
    if (!(event.target instanceof Element)) return
    const button = event.target.closest<HTMLButtonElement>("button[data-glossary]")
    const key = button?.dataset.glossary
    if (!key || !Object.hasOwn(glossary, key)) return
    opener = button ?? undefined
    setTerm(glossary[key as keyof typeof glossary])
    queueMicrotask(() => {
      if (!dialog.open) dialog.showModal()
    })
  }

  return (
    <SiteFrame page="api-01">
      <div class="container course-shell">
        <nav class="breadcrumb" aria-label="Localização">
          <a href="/">Início</a><span aria-hidden="true">/</span><span aria-current="page">API 01</span>
        </nav>

        <div class="course-layout">
          <aside class="lesson-sidebar">
            <nav aria-label="Aulas da API 01" class="chapter-menu">
              <div class="sidebar-heading">
                <p class="eyebrow">API 01</p>
                <h2>API de tarefas</h2>
              </div>
              <For each={groups}>{(group) => (
                <div class="chapter-group">
                  <h3>{group.title}</h3>
                  <ol>
                    <For each={group.lessons}>{(item) => (
                      <li>
                        <a href={lessonHref(item.slug)} aria-current={item.id === lesson.id ? "page" : undefined}>
                          <span class="chapter-number" aria-hidden="true">{String(item.order + 1).padStart(2, "0")}</span>
                          <span>{item.title}</span>
                        </a>
                      </li>
                    )}</For>
                  </ol>
                </div>
              )}</For>
            </nav>
            <details class="mobile-chapters">
              <summary>Aulas da API 01</summary>
              <nav aria-label="Selecionar aula">
                <ol>
                  <For each={lessons}>{(item) => (
                    <li>
                      <a href={lessonHref(item.slug)} aria-current={item.id === lesson.id ? "page" : undefined}>
                        {item.order + 1}. {item.title}
                      </a>
                    </li>
                  )}</For>
                </ol>
              </nav>
            </details>
          </aside>

          <main id="conteudo" tabindex="-1" class="lesson-main">
            <article aria-labelledby="lesson-title" onClick={openGlossary}>
              <header class="lesson-header">
                <p class="eyebrow">Aula {String(lesson.order + 1).padStart(2, "0")} de {lessons.length}</p>
                <h1 id="lesson-title">{lesson.title}</h1>
              </header>

              <section class="objectives" aria-labelledby="objectives-title">
                <h2 id="objectives-title">O que você vai fazer</h2>
                <ul>
                  <For each={lesson.objectives}>{(objective) => <li>{objective}</li>}</For>
                </ul>
              </section>

              <div class="lesson-content">
                <For each={lesson.blocks}>{(block) => {
                  if (block.type === "markdown" && "html" in block) {
                    return <div class="prose" innerHTML={block.html} />
                  }
                  if (block.type === "editor" && "files" in block && block.files) {
                    return <CodeEditor files={block.files} />
                  }
                  if (block.type === "code" && "code" in block && block.code !== undefined) {
                    return (
                      <CodeBlock
                        language={block.language ?? "text"}
                        code={block.code}
                        highlighted={block.highlighted ?? ""}
                      />
                    )
                  }
                }}</For>
              </div>
            </article>

            <nav class="lesson-pagination" aria-label="Sequência das aulas">
              <Show when={previous}>
                {(entry) => <a href={lessonHref(entry().slug)}><span>Aula anterior</span><strong>{entry().title}</strong></a>}
              </Show>
              <Show when={next} fallback={<a class="next-lesson" href="/#trilhas"><span>Concluiu a API 01?</span><strong>Voltar às trilhas</strong></a>}>
                {(entry) => <a class="next-lesson" href={lessonHref(entry().slug)}><span>Próxima aula</span><strong>{entry().title}</strong></a>}
              </Show>
            </nav>
          </main>

          <aside class="lesson-index">
            <nav aria-label="Seções da aula">
              <h2>Nesta aula</h2>
              <a href="#objectives-title">Objetivo</a>
              <For each={lesson.sections}>{(section) => <a href={"#" + section.id}>{section.title}</a>}</For>
            </nav>
          </aside>
        </div>
      </div>

      <dialog
        ref={dialog}
        class="glossary-dialog"
        aria-labelledby="glossary-title"
        aria-describedby="glossary-description"
        onClose={() => opener?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.close()
        }}
      >
        <div class="dialog-content">
          <div class="dialog-header">
            <p class="eyebrow">Glossário Rust</p>
            <button type="button" class="dialog-close" aria-label="Fechar glossário" autofocus onClick={() => dialog.close()}>×</button>
          </div>
          <h2 id="glossary-title">{term()?.label}</h2>
          <p id="glossary-description">{term()?.description}</p>
          <Show when={term()?.example}>{(example) => <pre class="dialog-example"><code>{example()}</code></pre>}</Show>
        </div>
      </dialog>
    </SiteFrame>
  )
}

render(() => <CoursePage />, document.getElementById("app")!)
