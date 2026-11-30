import { Button } from "~/components/ui/button"
import { For, Show } from "solid-js"
import { Badge } from "~/components/ui/badge"
import { Card, CardDescription, CardTitle } from "~/components/ui/card"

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
        <Badge variant="outline" class={"rounded-md " + (props.item.link ? "text-rust-deep" : "text-muted")}>
          {props.item.link ? "Disponível" : "Em breve"}
        </Badge>
      </div>
      <CardTitle role="heading" aria-level={3} class="mt-[.4rem] font-heading text-[1.4rem] font-bold tracking-[-.04em]">{props.item.title}</CardTitle>
      <CardDescription class="text-base leading-[1.55] text-muted">{props.item.description}</CardDescription>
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
        <Show when={item.link} fallback={<Card class={card + " border-line bg-surface"}><CardContent item={item} /></Card>}>
          {(link) => (
            <Button
              variant={null} size={null}
              class={card + " group h-auto justify-start whitespace-normal text-left border-rust-line bg-rust-tint hover:border-rust hover:bg-rust-hover"}
              as="a" href={link().href}
            >
              <CardContent item={item} />
            </Button>
          )}
        </Show>
      )}</For>
    </div>
  )
}
