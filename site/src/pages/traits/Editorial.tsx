import { For, Show } from "solid-js"
import { Code } from "../../components/lesson/Code"
import type { Comparison, Diagram, Example, Reference } from "./model"

export function Inline(props: { text: string }) {
  return <For each={props.text.split("`")}>{(part, index) => (
    index() % 2 === 1 ? <code>{part}</code> : part
  )}</For>
}

const exampleLabels = {
  program: "Programa completo",
  excerpt: "Recorte didático",
  invalid: "Exemplo que não compila",
}

export function RustExample(props: { example: Example }) {
  return (
    <div class="grid min-w-0 gap-2">
      <p class="text-sm font-[650] text-muted">{exampleLabels[props.example.kind]}</p>
      <Code language="rust">{props.example.code}</Code>
      <Show when={props.example.output}>
        {(output) => (
          <figure class="min-w-0 rounded-lg border border-line bg-surface px-3 py-2 sm:px-4">
            <figcaption class="mb-1 text-sm font-[650] text-muted">
              {props.example.kind === "invalid" ? "Diagnóstico esperado" : "Saída esperada"}
            </figcaption>
            <pre class="overflow-x-auto font-mono text-sm leading-relaxed text-ink">{output()}</pre>
          </figure>
        )}
      </Show>
    </div>
  )
}

export function FlowDiagram(props: { diagram: Diagram }) {
  return (
    <figure class="min-w-0 rounded-lg border border-line bg-surface p-4">
      <figcaption class="mb-3 text-sm text-muted">{props.diagram.caption}</figcaption>
      <div class="grid gap-3">
        <For each={props.diagram.paths}>{(path) => (
          <ol class="!m-0 flex !list-none flex-wrap items-center gap-2 !p-0">
            <For each={path}>{(label, index) => (
              <li class="!m-0 flex min-w-0 items-center gap-2">
                <Show when={index() > 0}><span class="text-rust-deep" aria-hidden="true">→</span></Show>
                <span class="min-w-0 rounded-md border border-line bg-catalog px-2.5 py-1.5 text-sm font-[600] text-ink">{label}</span>
              </li>
            )}</For>
          </ol>
        )}</For>
      </div>
    </figure>
  )
}

export function ComparisonTable(props: { table: Comparison }) {
  return (
    <div class="min-w-0 overflow-x-auto rounded-lg border border-line bg-surface">
      <table class="w-full border-collapse text-left text-sm">
        <caption class="p-3 text-left font-[650] text-ink">{props.table.caption}</caption>
        <thead class="bg-catalog text-ink">
          <tr>
            <For each={props.table.columns}>{(column) => (
              <th scope="col" class="px-3 py-2">{column}</th>
            )}</For>
          </tr>
        </thead>
        <tbody>
          <For each={props.table.rows}>{(row) => (
            <tr class="border-t border-line">
              <For each={row}>{(cell, index) => (
                index() === 0
                  ? <th scope="row" class="px-3 py-2 align-top font-[650]"><Inline text={cell} /></th>
                  : <td class="px-3 py-2 align-top"><Inline text={cell} /></td>
              )}</For>
            </tr>
          )}</For>
        </tbody>
      </table>
    </div>
  )
}

export function Sources(props: { references: readonly Reference[] }) {
  return (
    <ul class="list-disc space-y-1 ps-5 text-sm text-muted">
      <For each={props.references}>{(reference) => (
        <li><a class="text-rust-deep underline underline-offset-3" href={reference.href}>{reference.title}</a></li>
      )}</For>
    </ul>
  )
}
