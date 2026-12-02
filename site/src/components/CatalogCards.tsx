import { For, Show } from "solid-js"
import { CatalogCard } from "./CatalogCard"

export type CatalogItem = {
  title: string
  description: string
  label?: string
} & (
  | { status: "available"; link: { href: string; action: string } }
  | { status: "coming-soon"; link?: never }
)

export function CatalogCards(props: { items: readonly CatalogItem[]; kind: "courses" | "apis" }) {
  return (
    <div
      class={"grid grid-cols-1 gap-[.68rem] sm:grid-cols-2 sm:gap-[.85rem] " + (props.kind === "courses" ? "lg:grid-cols-3" : "lg:grid-cols-4")}
    >
      <For each={props.items}>{(item) => {
        const content = () => (
          <CatalogCard.Root status={item.status}>
            <CatalogCard.Header>
              <Show when={item.label}>
                {(label) => <CatalogCard.Label>{label()}</CatalogCard.Label>}
              </Show>
              <CatalogCard.Badge />
            </CatalogCard.Header>

            <CatalogCard.Title>{item.title}</CatalogCard.Title>
            <CatalogCard.Description>{item.description}</CatalogCard.Description>

            <Show when={item.link}>
              {(link) => <CatalogCard.Action>{link().action}</CatalogCard.Action>}
            </Show>
          </CatalogCard.Root>
        )

        return (
          <Show when={item.link} fallback={content()}>
            {(link) => <CatalogCard.Link href={link().href}>{content()}</CatalogCard.Link>}
          </Show>
        )
      }}</For>
    </div>
  )
}
