import { For, Show } from "solid-js"

export type BreadcrumbItem = {
  label: string
  href?: string
}

export function Breadcrumb(props: { items: readonly BreadcrumbItem[]; class?: string }) {
  return (
    <nav class={["text-[.9rem] text-muted", props.class ?? "mb-[.85rem] sm:mb-[1.45rem]"]} aria-label="Localização">
      <ol class="flex list-none flex-wrap items-center gap-x-[.7rem] gap-y-[.55rem]">
        <For each={props.items}>{(item, index) => (
          <li class="flex items-center gap-[.7rem]">
            <Show when={index() > 0}>
              <span class="text-[1.13rem] leading-none" aria-hidden="true">›</span>
            </Show>
            <Show when={item.href} fallback={<span class="font-[650] text-ink" aria-current="page">{item.label}</span>}>
              {(href) => <a class="underline underline-offset-[.24em]" href={href()}>{item.label}</a>}
            </Show>
          </li>
        )}</For>
      </ol>
    </nav>
  )
}
