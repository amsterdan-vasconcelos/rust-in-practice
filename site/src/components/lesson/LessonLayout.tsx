import { useLocation } from "@solidjs/router"
import type { JSX } from "@solidjs/web"
import type { ChapterHeading } from "./Lesson"
import { LessonSidebar } from "./LessonSidebar"
import type { LessonNavigationGroup } from "./Navigation"

type LessonLayoutProps = {
  navigation: readonly LessonNavigationGroup[]
  outline: readonly ChapterHeading[]
  children: JSX.Element
}

export function LessonLayout(props: LessonLayoutProps) {
  const location = useLocation()
  const currentHref = () => location.pathname.replace(/\/$/, "")

  return (
    <ReadingLayout sidebar={(content) => (
      <LessonSidebar groups={props.navigation} sections={props.outline} currentHref={currentHref()} content={content} />
    )}>
      {() => props.children}
    </ReadingLayout>
  )
}

export function ReadingLayout(props: {
  sidebar: (content: () => HTMLElement) => JSX.Element
  children: (content: () => HTMLElement) => JSX.Element
}) {
  let content!: HTMLElement
  const getContent = () => content

  return (
    <div class="page-width grid min-h-[calc(100dvh-var(--lesson-header-height))] grid-cols-1 gap-x-[clamp(1.5rem,3.5vw,4rem)] [--lesson-sidebar-width:15rem] md:grid-cols-[var(--lesson-sidebar-width)_minmax(0,1fr)] lg:[--lesson-sidebar-width:17rem]">
      <div class="sticky top-(--lesson-header-height) z-10 min-w-0 self-start md:static">
        {props.sidebar(getContent)}
      </div>

      <main
        ref={content}
        id="conteudo"
        tabindex="-1"
        class="lesson-content mx-auto w-full max-w-[66rem] min-w-0 pt-5 pb-12 md:pt-8 md:pb-16"
      >
        {props.children(getContent)}
      </main>
    </div>
  )
}
