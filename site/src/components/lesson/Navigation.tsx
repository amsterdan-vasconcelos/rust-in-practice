import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/solid/collapsible"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@ui-sdk/solid/navigation-menu"
import { For, NoHydration, Show } from "solid-js"
import { ScrollRegion } from "../ScrollRegion"

type LessonNavigationItem = {
  href: string
  title: string
  number?: number
}

export type LessonNavigationGroup = {
  title: string
  lessons: readonly LessonNavigationItem[]
}

const lessonLinkClass = "grid grid-cols-[1.5rem_1fr] gap-[.4rem] rounded-[5px] px-[.4rem] py-2 leading-[1.4] text-muted underline underline-offset-[.16em] aria-[current=page]:bg-rust-tint aria-[current=page]:font-[660] aria-[current=page]:text-rust-deep md:items-baseline md:border-l-2 md:border-transparent md:px-2 md:py-[.42rem] md:text-sm md:leading-[1.37] md:no-underline md:hover:bg-[#f2ede7] md:hover:text-ink md:focus-visible:outline-offset-[-1px] md:aria-[current=page]:border-l-rust md:aria-[current=page]:hover:bg-rust-tint md:aria-[current=page]:hover:text-rust-deep"

function LessonLinkLabel(props: { item: LessonNavigationItem }) {
  return (
    <>
      <Show when={props.item.number !== undefined}>
        <span class="font-mono text-[.8125rem] leading-[1.4] text-rust-deep" aria-hidden="true">
          {String(props.item.number).padStart(2, "0")}
        </span>
      </Show>
      <span>{props.item.title}</span>
    </>
  )
}

function NavigationItem(props: { item: LessonNavigationItem; current: boolean }) {
  return (
    <NavigationMenuItem>
      <NavigationMenuLink class={lessonLinkClass} href={props.item.href} current={props.current}>
        <LessonLinkLabel item={props.item} />
      </NavigationMenuLink>
    </NavigationMenuItem>
  )
}

export function LessonNavigation(props: {
  groups: readonly LessonNavigationGroup[]
  isCurrent: (href: string) => boolean
}) {
  const label = "Aulas do curso"
  const lessons = () => props.groups.flatMap((group) => group.lessons)

  return (
    <>
      <div class="hidden md:block">
        <ScrollRegion scrollbarWidth="thin" class="max-h-[calc(100vh-2rem)] overflow-auto py-[.8rem] pr-[.95rem]">
          <NavigationMenu orientation="vertical" aria-label={label}>
            <h2 class="mt-1 pl-[.55rem] text-[1.65rem] tracking-[-.04em]">{label}</h2>
            <NavigationMenuList class="list-none">
              <For each={props.groups}>{(group) => (
                <li class="mt-[1.35rem]">
                  <h3 class="mx-[.55rem] mb-[.4rem] font-sans text-sm leading-[1.3] text-muted">
                    {group.title}
                  </h3>
                  <ol class="grid list-none gap-[.12rem]">
                    <For each={group.lessons}>{(item) => (
                      <NavigationItem item={item} current={props.isCurrent(item.href)} />
                    )}</For>
                  </ol>
                </li>
              )}</For>
            </NavigationMenuList>
          </NavigationMenu>
        </ScrollRegion>
      </div>

      <Collapsible class="max-w-lg rounded-lg border border-[#cfc1b6] bg-surface md:hidden [@media(scripting:none)]:hidden">
        <CollapsibleTrigger class="min-h-11 w-full cursor-pointer px-[.85rem] py-[.65rem] text-left font-[650] text-ink">
          {label}
        </CollapsibleTrigger>
        <CollapsiblePanel>
          <NavigationMenu orientation="vertical" aria-label={label}>
            <NavigationMenuList class="list-none px-[.8rem] pb-[.6rem]">
              <For each={lessons()}>{(item) => (
                <NavigationItem item={item} current={props.isCurrent(item.href)} />
              )}</For>
            </NavigationMenuList>
          </NavigationMenu>
        </CollapsiblePanel>
      </Collapsible>

      <NoHydration>
        <noscript>
          <details class="max-w-lg rounded-lg border border-[#cfc1b6] bg-surface md:hidden">
            <summary class="min-h-11 cursor-pointer px-[.85rem] py-[.65rem] font-[650] text-ink">{label}</summary>
            <nav aria-label={label}>
              <ol class="list-none px-[.8rem] pb-[.6rem]">
                <For each={lessons()}>{(item) => (
                  <li>
                    <a class={lessonLinkClass} href={item.href} aria-current={props.isCurrent(item.href) ? "page" : undefined}>
                      <LessonLinkLabel item={item} />
                    </a>
                  </li>
                )}</For>
              </ol>
            </nav>
          </details>
        </noscript>
      </NoHydration>
    </>
  )
}
