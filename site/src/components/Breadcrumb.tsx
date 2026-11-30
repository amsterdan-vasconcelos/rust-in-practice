import { For, Show } from "solid-js"
import {
  Breadcrumb as Navigation,
  BreadcrumbItem as NavigationItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "~/components/ui/breadcrumb"

export type BreadcrumbItem = {
  label: string
  href?: string
}

export function Breadcrumb(props: { items: readonly BreadcrumbItem[]; class?: string }) {
  return (
    <Navigation class={props.class ?? "mb-[.85rem] sm:mb-[1.45rem]"} aria-label="Localização">
      <BreadcrumbList class="list-none gap-x-[.7rem] gap-y-[.55rem] text-[.9rem]">
        <For each={props.items}>{(item, index) => (
          <>
            <Show when={index() > 0}><BreadcrumbSeparator /></Show>
            <NavigationItem>
              <Show when={item.href} fallback={<BreadcrumbPage class="font-[650] text-ink">{item.label}</BreadcrumbPage>}>
                {(href) => <BreadcrumbLink href={href()} class="underline underline-offset-[.24em]">{item.label}</BreadcrumbLink>}
              </Show>
            </NavigationItem>
          </>
        )}</For>
      </BreadcrumbList>
    </Navigation>
  )
}
