import { Icon } from "~/components/Icon"
import { createEffect, createMemo, createSignal, NoHydration, Show } from "solid-js"
import { Button } from "~/components/ui/button"
import { SidebarHeader } from "~/components/ui/sidebar"
import { Sidebar } from "../Sidebar"
import { LessonNumber, type ChapterHeading } from "./Lesson"
import { LessonNavigation, type LessonNavigationGroup } from "./Navigation"
import { PageOutline, useActiveSection } from "./PageOutline"

export function LessonSidebar(props: {
  groups: readonly LessonNavigationGroup[]
  sections: readonly ChapterHeading[]
  currentHref: string
  content: () => HTMLElement
}) {
  const [showLessons, setShowLessons] = createSignal(false)
  const activeSection = useActiveSection(() => props.sections, props.content)
  const lessons = createMemo(() => props.groups.flatMap((group) => group.lessons))
  const currentLesson = () => lessons().find((lesson) => lesson.href === props.currentHref)

  createEffect(() => props.currentHref, () => { setShowLessons(false) })

  const select = (event: MouseEvent, close: () => void, href?: string) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (href === props.currentHref) {
      event.preventDefault()
      setShowLessons(false)
    }
    close()
  }

  return (
    <>
      <div class="[@media(scripting:none)]:hidden">
        <Sidebar label="Navegação da aula" activeItem={showLessons() ? props.currentHref : activeSection()}>
          {(close) => (
            <>
              <SidebarHeader data-scroll-header class="sticky top-0 z-10 border-b border-line bg-surface px-3 pt-3 pb-2">
                <Button
                  variant="ghost"
                  size={null}
                  onClick={() => setShowLessons(!showLessons())}
                  class="flex min-h-10 w-full items-center gap-2 rounded-md bg-rust-tint px-2 text-left text-sm font-[650] text-rust-deep hover:bg-rust-deep/15 focus-visible:outline-offset-[-2px]"
                >
                  <Icon name={showLessons() ? "arrow-right" : "arrow-left"} />
                  {showLessons() ? "Capítulos da aula atual" : "Voltar às aulas"}
                </Button>
                <Show when={showLessons()} fallback={
                  <Show when={currentLesson()}>
                    {(lesson) => (
                      <div class="grid gap-1 px-2 pt-2">
                        <Show when={lesson().number}>
                          {(number) => <LessonNumber number={number()} total={lessons().length} />}
                        </Show>
                        <h2 class="text-base font-[740] tracking-[-.035em]">{lesson().title}</h2>
                      </div>
                    )}
                  </Show>
                }>
                  <h2 class="px-2 pt-2 text-[1.18rem] font-[740] tracking-[-.035em]">Aulas do curso</h2>
                </Show>
              </SidebarHeader>
              <div class="p-3">
                <Show
                  when={!showLessons()}
                  fallback={<LessonNavigation groups={props.groups} currentHref={props.currentHref} onSelect={(event, href) => select(event, close, href)} />}
                >
                  <PageOutline sections={props.sections} activeSection={activeSection()} onSelect={(event) => select(event, close)} />
                </Show>
              </div>
            </>
          )}
        </Sidebar>
      </div>
      <NoHydration>
        <noscript>
          <details class="mb-2 rounded-md border border-line bg-surface p-3">
            <summary class="cursor-pointer text-sm font-[650]">Capítulos da aula</summary>
            <PageOutline sections={props.sections} />
          </details>
          <details class="rounded-md border border-line bg-surface p-3">
            <summary class="cursor-pointer text-sm font-[650]">Aulas do curso</summary>
            <LessonNavigation groups={props.groups} currentHref={props.currentHref} />
          </details>
        </noscript>
      </NoHydration>
    </>
  )
}
