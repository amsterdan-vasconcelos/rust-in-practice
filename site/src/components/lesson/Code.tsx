import { createMemo, For, Show } from "solid-js"
import highlight from "highlight.js/lib/core"
import bash from "highlight.js/lib/languages/bash"
import json from "highlight.js/lib/languages/json"
import rust from "highlight.js/lib/languages/rust"
import sql from "highlight.js/lib/languages/sql"
import toml from "highlight.js/lib/languages/ini"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "~/components/ui/code-block"
import { toast } from "~/components/ui/toast"

highlight.registerLanguage("bash", bash)
highlight.registerLanguage("json", json)
highlight.registerLanguage("rust", rust)
highlight.registerLanguage("sql", sql)
highlight.registerLanguage("toml", toml)

type Language = "bash" | "json" | "rust" | "sql" | "text" | "toml"
type Snippet = { language: Language; children: string }

const labels: Record<Language, string> = {
  bash: "Terminal", json: "JSON", rust: "Rust", sql: "SQL", text: "Exemplo", toml: "TOML",
}

function highlightedLines(code: string, language: Exclude<Language, "text">) {
  const html = highlight.highlight(code, { language, ignoreIllegals: true }).value
  const spans: string[] = []

  return html.split("\n").map((line) => {
    const opening = spans.join("")
    for (const tag of line.matchAll(/<span[^>]*>|<\/span>/g)) {
      if (tag[0] === "</span>") spans.pop()
      else spans.push(tag[0])
    }
    return opening + line + "</span>".repeat(spans.length)
  })
}

function SnippetContent(props: Snippet & { label: string; numbered?: boolean; wrap?: boolean }) {
  const lines = createMemo(() => {
    const code = props.children.replace(/\r?\n$/, "")
    return props.language === "text" ? code.split("\n") : highlightedLines(code, props.language)
  })

  return (
    <CodeBlockContent
      role="region"
      aria-label={props.label}
      lineNumbers={props.numbered}
      wrap={props.wrap}
      class="syntax-highlight max-h-[31.5rem] bg-editor px-3 py-3 text-sm leading-[1.65] text-editor-text scheme-dark focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-editor-accent"
    >
      <For each={lines()}>{(line) => (
        <CodeBlockLine>
          <Show when={props.language === "text"} fallback={<span innerHTML={line || "\n"} />}>{line || "\n"}</Show>
        </CodeBlockLine>
      )}</For>
    </CodeBlockContent>
  )
}

export function Code(props: Snippet & { path?: string; checkpoint?: true }) {
  const label = () => props.path ?? labels[props.language]
  return (
    <CodeBlock class="rounded-[.875rem] border border-editor-line bg-editor text-editor-text">
      <CodeBlockHeader class="min-h-14 flex-wrap gap-2 border-b border-editor-line bg-editor-bar px-3 py-2.5">
        <CodeBlockTitle class="font-mono text-sm font-semibold whitespace-normal wrap-anywhere">{label()}</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton
            value={props.children}
            class="gap-2 border border-editor-line bg-editor-bar px-2.5 text-editor-text hover:bg-editor hover:text-editor-accent"
            onCopy={() => toast.success("Código copiado.", { duration: 2500 })}
            onCopyError={() => toast.error("Não foi possível copiar o código.", {
              description: "Selecione o código para copiar manualmente.",
              duration: 5000,
            })}
          />
        </CodeBlockActions>
      </CodeBlockHeader>
      <SnippetContent language={props.language} label={props.path ? "Código de " + props.path : label()} numbered>{props.children}</SnippetContent>
    </CodeBlock>
  )
}

export function CodeExample(props: Snippet & { title?: string }) {
  return (
    <CodeBlock class={props.title ? "rounded-lg border-rust-line bg-editor" : "mt-4 rounded-lg bg-editor"}>
      <Show when={props.title}>
        <CodeBlockHeader class="border-b border-rust-line bg-rust-tint px-3 py-2.5">
          <CodeBlockTitle class="font-semibold whitespace-normal wrap-anywhere text-ink">{props.title}</CodeBlockTitle>
        </CodeBlockHeader>
      </Show>
      <SnippetContent language={props.language} label={props.title ?? "Exemplo do glossário"} wrap={Boolean(props.title)}>{props.children}</SnippetContent>
    </CodeBlock>
  )
}
