import { Button } from "@ui-sdk/solid/button"
import { toast } from "@ui-sdk/solid/toast"
import { createMemo, For, Show } from "solid-js"
import highlight from "highlight.js/lib/core"
import bash from "highlight.js/lib/languages/bash"
import json from "highlight.js/lib/languages/json"
import rust from "highlight.js/lib/languages/rust"
import sql from "highlight.js/lib/languages/sql"
import toml from "highlight.js/lib/languages/ini"
import { ScrollRegion } from "../ScrollRegion"

highlight.registerLanguage("bash", bash)
highlight.registerLanguage("json", json)
highlight.registerLanguage("rust", rust)
highlight.registerLanguage("sql", sql)
highlight.registerLanguage("toml", toml)

type Language = "bash" | "json" | "rust" | "sql" | "text" | "toml"

type Snippet = {
  language: Language
  children: string
}

function highlightCode(code: string, language: Language) {
  return highlight.highlight(code, { language, ignoreIllegals: true }).value
}

function CopyButton(props: { code: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(props.code)
      toast.success("Código copiado.", { id: "copy-code", description: "", duration: 2500 })
    } catch {
      toast.error("Não foi possível copiar o código.", {
        id: "copy-code",
        description: "Selecione o código para copiar manualmente.",
        duration: Infinity,
      })
    }
  }

  return (
    <Button
      class="ms-auto inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md border border-[#655950] px-2.5 py-1 text-sm hover:border-editor-accent hover:text-editor-accent focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-editor-accent data-pending:opacity-70"
      onClick={copy}
      pendingAnnouncement="Copiando código"
    >
      <span
        class="relative mx-0.5 h-3 w-[.6875rem] rounded-xs border border-current before:absolute before:inset-[-.25rem_.125rem_.125rem_-.25rem] before:rounded-tl-xs before:border-t before:border-l before:border-current"
        aria-hidden="true"
      />
      Copiar código
    </Button>
  )
}

const labels: Record<Language, string> = {
  bash: "Terminal",
  json: "JSON",
  rust: "Rust",
  sql: "SQL",
  text: "Exemplo",
  toml: "TOML",
}

export function Code(props: Snippet & { path?: string; checkpoint?: true }) {
  const label = () => props.path ?? labels[props.language]
  const lineCount = createMemo(() => props.children.replace(/\r?\n$/, "").split(/\r?\n/).length)

  return (
    <figure class="w-full min-w-0 overflow-hidden rounded-[.875rem] border border-editor-line bg-editor text-editor-text">
      <figcaption class="flex min-h-14 flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-editor-line bg-editor-bar px-3 py-2.5 min-[34.0625rem]:pr-3.5 min-[34.0625rem]:pl-4">
        <div class="flex min-w-0 items-baseline gap-2.5 font-mono text-sm font-semibold wrap-anywhere">
          <span class="shrink-0 font-bold text-editor-accent" aria-hidden="true">{props.language === "bash" ? ">_" : "{ }"}</span>
          <span>{label()}</span>
        </div>
        <CopyButton code={props.children} />
      </figcaption>
      <ScrollRegion
        class="max-h-[31.5rem] overflow-auto scheme-dark focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-editor-accent"
        label={props.path ? "Código de " + props.path : label()}
      >
        <div class="flex min-w-max pt-3.5 pb-4 font-mono text-sm leading-[1.65]">
          <div class="sticky start-0 w-10 shrink-0 self-stretch border-r border-editor-line bg-editor pe-2 text-end text-[#aca098] tabular-nums select-none min-[34.0625rem]:w-[3.125rem] min-[34.0625rem]:pe-2.5" aria-hidden="true">
            <For each={Array.from({ length: lineCount() }, (_, index) => index + 1)}>
              {(number) => <div>{number}</div>}
            </For>
          </div>
          <pre class="syntax-highlight ps-2.5 pe-4 whitespace-pre min-[34.0625rem]:ps-3.5 min-[34.0625rem]:pe-5">
            <HighlightedCode language={props.language}>{props.children}</HighlightedCode>
          </pre>
        </div>
      </ScrollRegion>
    </figure>
  )
}

function HighlightedCode(props: Snippet) {
  return (
    <Show when={props.language !== "text"} fallback={<code>{props.children}</code>}>
      <code class={"language-" + props.language} innerHTML={highlightCode(props.children, props.language)} />
    </Show>
  )
}

export function CodeExample(props: Snippet) {
  return (
    <div class="mt-4 overflow-hidden rounded-lg bg-[#211e1c]">
      <ScrollRegion class="overflow-auto scheme-dark" label="Exemplo do glossário">
        <pre class="syntax-highlight p-4 font-mono text-[.85rem] leading-[1.65] text-[#f2eae3]">
          <HighlightedCode language={props.language}>{props.children}</HighlightedCode>
        </pre>
      </ScrollRegion>
    </div>
  )
}
