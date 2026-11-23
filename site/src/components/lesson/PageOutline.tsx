import type { JSX } from "@solidjs/web"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@ui-sdk/solid/navigation-menu"
import { ScrollRegion } from "../ScrollRegion"

export function PageOutline(props: { children: JSX.Element }) {
  return (
    <aside class="min-w-0 rounded-lg border border-line px-4 py-[.8rem] md:col-start-2 md:row-start-1 lg:sticky lg:top-4 lg:col-start-3 lg:rounded-none lg:border-0 lg:border-l lg:py-0 lg:pr-0 lg:pl-[.95rem]">
      <ScrollRegion scrollbarWidth="thin" class="lg:max-h-[calc(100vh-2rem)] lg:overflow-auto lg:pt-4">
        <NavigationMenu orientation="vertical" aria-label="Seções da aula">
          <h2 class="mb-2 text-[1.06rem] font-[740] tracking-[-.025em] lg:mb-[.8rem]">Nesta aula</h2>
          <NavigationMenuList class="flex list-none flex-wrap items-baseline gap-x-[.9rem] gap-y-[.55rem] lg:grid lg:gap-[.65rem]">
            {props.children}
          </NavigationMenuList>
        </NavigationMenu>
      </ScrollRegion>
    </aside>
  )
}

export function PageOutlineItem(props: { id: string; children: JSX.Element }) {
  return (
    <NavigationMenuItem>
      <NavigationMenuLink
        class="block text-sm leading-[1.35] text-muted hover:text-rust-deep hover:underline hover:underline-offset-[.18em]"
        href={"#" + props.id}
      >
        {props.children}
      </NavigationMenuLink>
    </NavigationMenuItem>
  )
}
