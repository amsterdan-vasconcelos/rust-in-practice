import { Button } from "@ui-sdk/solid/button"
import { For, Show } from "solid-js"

type CatalogItem = {
  title: string
  description: string
  label?: string
  link?: { href: string; action: string }
}

const card = "flex flex-col items-start gap-[.65rem] rounded-2xl border p-[1.15rem] sm:min-h-[12.8rem] lg:min-h-[13.6rem]"

function CardContent(props: { item: CatalogItem }) {
  return (
    <>
      <div class="flex w-full items-center justify-between gap-[.45rem]">
        <Show when={props.item.label}>
          {(label) => <span class="font-mono text-sm leading-[1.4] font-medium text-rust-deep">{label()}</span>}
        </Show>
        <span class={"text-[.8125rem] leading-[1.4] " + (props.item.link ? "text-rust-deep" : "text-muted")}>
          {props.item.link ? "Disponível" : "Em breve"}
        </span>
      </div>
      <h3 class="mt-[.4rem] text-[1.4rem] tracking-[-.04em]">{props.item.title}</h3>
      <p class="text-base leading-[1.55] text-muted">{props.item.description}</p>
      <Show when={props.item.link}>
        {(link) => (
          <span class="mt-auto py-1 text-[.9rem] font-[710] text-rust-deep underline underline-offset-[.2em] group-hover:decoration-[.15em]">
            {link().action}
          </span>
        )}
      </Show>
    </>
  )
}

export function CatalogCards(props: { items: readonly CatalogItem[]; kind: "courses" | "apis" }) {
  return (
    <div
      class={"grid grid-cols-1 gap-[.68rem] sm:grid-cols-2 sm:gap-[.85rem] " + (props.kind === "courses" ? "lg:grid-cols-3" : "lg:grid-cols-4")}
    >
      <For each={props.items}>{(item) => (
        <Show when={item.link} fallback={<article class={card + " border-line bg-surface"}><CardContent item={item} /></article>}>
          {(link) => (
            <Button
              class={card + " group border-[#dcad98] bg-rust-tint hover:border-[#bd785d] hover:bg-[#f7e5db]"}
              render={(linkProps) => <a {...linkProps} href={link().href} />}
            >
              <CardContent item={item} />
            </Button>
          )}
        </Show>
      )}</For>
    </div>
  )
}
