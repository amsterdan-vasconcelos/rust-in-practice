import { createMemo, createSignal, For, Show } from "solid-js"
import { Empty, EmptyHeader, EmptyTitle } from "~/components/ui/empty"
import { Field, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { courseSections } from "./content"

const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
const plain = (value: string) => value.replaceAll("`", "").replace(/\s+/g, " ").trim()

const searchIndex = courseSections.map(({ lesson, section, href }) => {
  const snippets = section.blocks.flatMap((block) => {
    if (typeof block === "string") return [plain(block)]
    if (block.kind === "table") return [plain(block.caption), ...block.rows.map((row) => plain(row.join(" ")))]
    if (block.kind === "diagram") return [plain(block.caption), ...block.paths.map((path) => plain(path.join(" ")))]
    return block.code.split("\n").map(plain).filter(Boolean)
  })
  return { lesson, section, href, snippets, text: normalize([lesson.title, section.title, ...snippets].join(" ")) }
})

function excerpt(snippets: readonly string[], words: readonly string[]) {
  const paragraph = snippets.find((snippet) => words.some((word) => normalize(snippet).includes(word))) ?? snippets[0]
  const matches = words.map((word) => normalize(paragraph).indexOf(word)).filter((index) => index >= 0)
  const firstMatch = matches.length ? Math.min(...matches) : 0
  const start = Math.max(0, firstMatch - 50)
  const fragment = paragraph.slice(start, start + 165)
  return (start ? "…" : "") + fragment + (start + fragment.length < paragraph.length ? "…" : "")
}

export function CourseSearch() {
  const [query, setQuery] = createSignal("")
  const words = createMemo(() => normalize(query()).trim().split(/\s+/).filter(Boolean))
  const results = createMemo(() => words().length
    ? searchIndex.filter(({ text }) => words().every((word) => text.includes(word)))
    : [])

  return (
    <section id="busca" class="grid gap-3" aria-labelledby="busca-titulo">
      <h2 id="busca-titulo" class="text-2xl tracking-tight">Busca no curso</h2>
      <form role="search" class="grid gap-2" onSubmit={(event) => event.preventDefault()}>
        <Field>
          <FieldLabel for="trait-search">Termo de busca</FieldLabel>
          <Input
            id="trait-search"
            type="search"
            class="min-h-11 rounded-md border border-line bg-surface px-3 text-ink placeholder:text-muted"
            placeholder="Exemplo: tipo associado"
            value={query()}
            onInput={(event) => setQuery(event.currentTarget.value)}
          />
        </Field>
      </form>
      <Show when={words().length}>
        <Show when={results().length} fallback={
          <Empty role="status" class="items-start border border-line bg-surface p-4 text-left">
            <EmptyHeader class="items-start"><EmptyTitle>Nenhuma seção encontrada.</EmptyTitle></EmptyHeader>
          </Empty>
        }>
          <p role="status" class="text-sm text-muted">
            {results().length + (results().length === 1 ? " seção encontrada." : " seções encontradas.")}
          </p>
        </Show>
        <ul class="grid gap-3">
          <For each={results()}>{(result) => (
            <li class="border-t border-line pt-3">
              <p class="text-sm text-muted">Aula {result.lesson.number} · {result.lesson.title}</p>
              <a class="font-[650] text-rust-deep underline underline-offset-3" href={result.href}>{result.section.title}</a>
              <p class="mt-1 text-sm text-muted">{excerpt(result.snippets, words())}</p>
            </li>
          )}</For>
        </ul>
      </Show>
    </section>
  )
}
