import { For, Show } from "solid-js"
import { SidebarMenu, SidebarMenuItem } from "~/components/ui/sidebar"

type LessonNavigationItem = {
  href: string
  title: string
  number?: number
}

export type LessonNavigationGroup = {
  title: string
  lessons: readonly LessonNavigationItem[]
}

export function LessonNavigation(props: {
  groups: readonly LessonNavigationGroup[]
  currentHref?: string
  onSelect?: (event: MouseEvent, href: string) => void
}) {
  return (
    <nav aria-label="Aulas do curso">
      <For each={props.groups}>{(group) => (
        <section class="mb-4 last:mb-0">
          <h3 class="mb-1 px-2 font-sans text-sm font-[650] text-muted">{group.title}</h3>
          <SidebarMenu class="grid list-none gap-1">
            <For each={group.lessons}>{(lesson) => (
              <SidebarMenuItem>
                <a
                  href={lesson.href}
                  data-scroll-item={lesson.href}
                  aria-current={props.currentHref === lesson.href ? "page" : undefined}
                  onClick={(event) => props.onSelect?.(event, lesson.href)}
                  class="flex items-baseline gap-2 rounded-md border-s-2 border-transparent px-2 py-2 text-sm leading-snug text-muted hover:bg-catalog hover:text-ink focus-visible:outline-offset-[-2px] aria-[current=page]:border-rust aria-[current=page]:bg-rust-tint aria-[current=page]:font-[660] aria-[current=page]:text-rust-deep"
                >
                  <Show when={lesson.number !== undefined}>
                    <span class="shrink-0 font-mono text-[.8rem] text-rust-deep" aria-hidden="true">
                      {String(lesson.number).padStart(2, "0")}
                    </span>
                  </Show>
                  {lesson.title}
                </a>
              </SidebarMenuItem>
            )}</For>
          </SidebarMenu>
        </section>
      )}</For>
    </nav>
  )
}
