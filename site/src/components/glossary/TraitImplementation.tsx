import type { JSX } from "@solidjs/web"
import { CodeExample } from "../lesson/Code"

export function TraitImplementation(props: {
  title: string
  code: string
  source: string
  children: JSX.Element
}) {
  return (
    <section class="mt-6">
      <h3 class="text-lg">{props.title}</h3>
      <CodeExample language="rust">{props.code}</CodeExample>
      <p class="inline-code mt-3 leading-[1.65] text-muted">{props.children}</p>
      <a
        class="mt-2 inline-block text-sm text-rust-deep underline"
        href={props.source}
        target="_blank"
        rel="noopener"
      >
        Código-fonte de {props.title}
      </a>
    </section>
  )
}
