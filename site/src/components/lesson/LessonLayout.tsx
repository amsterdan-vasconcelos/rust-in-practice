import { useLocation } from "@solidjs/router"
import type { JSX } from "@solidjs/web"
import { For } from "solid-js"
import { Breadcrumb, type BreadcrumbItem } from "../Breadcrumb"
import type { ChapterHeading } from "./Lesson"
import { LessonNavigation, type LessonNavigationGroup } from "./Navigation"
import { PageOutline, PageOutlineItem } from "./PageOutline"

type LessonLayoutProps = {
  breadcrumbs: readonly BreadcrumbItem[]
  navigation: readonly LessonNavigationGroup[]
  outline: readonly ChapterHeading[]
  children: JSX.Element
}

export function LessonLayout(props: LessonLayoutProps) {
  const location = useLocation()
  const isCurrent = (href: string) => location.pathname.replace(/\/$/, "") === href.replace(/\/$/, "")

  return (
    <div class="page-width pt-4 pb-[2.4rem] sm:pt-[1.55rem] sm:pb-16">
      <Breadcrumb items={props.breadcrumbs} />

      <div class="grid grid-cols-1 items-start gap-x-[clamp(1.65rem,3.25vw,3.85rem)] gap-y-[1.35rem] md:grid-cols-[13.8rem_minmax(0,1fr)] lg:grid-cols-[14.75rem_minmax(0,1fr)_9rem]">
        <aside class="min-w-0 md:sticky md:top-4 md:col-start-1 md:row-span-2 md:row-start-1 md:border-r md:border-line lg:row-span-1">
          <LessonNavigation groups={props.navigation} isCurrent={isCurrent} />
        </aside>

        <PageOutline>
          <For each={props.outline}>{(section) => (
            <PageOutlineItem id={section.id}>{section.title}</PageOutlineItem>
          )}</For>
        </PageOutline>

        <main id="conteudo" tabindex="-1" class="max-w-[54rem] min-w-0 md:col-start-2 md:row-start-2 lg:row-start-1">
          {props.children}
        </main>
      </div>
    </div>
  )
}
