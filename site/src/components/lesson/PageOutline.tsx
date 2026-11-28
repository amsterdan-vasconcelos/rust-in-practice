import { createEffect, createSignal, For } from "solid-js"
import type { ChapterHeading } from "./Lesson"

export function useActiveSection(sections: () => readonly ChapterHeading[], getContent: () => HTMLElement) {
  const [activeSection, setActiveSection] = createSignal<string>()

  createEffect(sections, (headingsInOutline) => {
    let frame = 0
    let headings: HTMLElement[] = []
    const update = () => {
      frame = 0
      if (!headings.length) {
        const content = getContent()
        headings = headingsInOutline
          .map(({ id }) => content.querySelector<HTMLElement>(`#${CSS.escape(id)}`))
          .filter((heading) => heading !== null)
        if (!headings.length) {
          setActiveSection(undefined)
          return
        }
        layoutObserver.observe(content)
      }

      // Keep the last heading crossed near the top active throughout long chapters.
      const readingLine = Number.parseFloat(getComputedStyle(getContent()).scrollMarginTop) + 24
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      let current = headings[0]
      for (const heading of headings) {
        if (!atBottom && heading.getBoundingClientRect().top > readingLine) break
        current = heading
      }
      setActiveSection(current.id)
    }
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const layoutObserver = new ResizeObserver(scheduleUpdate)

    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate)
    scheduleUpdate()
    return () => {
      cancelAnimationFrame(frame)
      layoutObserver.disconnect()
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
    }
  })

  return activeSection
}

export function PageOutline(props: {
  sections: readonly ChapterHeading[]
  activeSection?: string
  onSelect?: (event: MouseEvent) => void
}) {
  return (
    <nav aria-label="Seções da aula">
      <ol class="grid list-none gap-1">
        <For each={props.sections}>{(section) => (
          <li>
            <a
              aria-current={props.activeSection === section.id ? "location" : undefined}
              data-scroll-item={section.id}
              href={"#" + section.id}
              onClick={props.onSelect}
              class="block rounded-md border-s-2 border-transparent px-2 py-2 text-sm leading-snug text-muted hover:bg-catalog hover:text-ink focus-visible:outline-offset-[-2px] aria-[current=location]:border-rust aria-[current=location]:bg-rust-tint aria-[current=location]:font-[660] aria-[current=location]:text-rust-deep"
            >
              {section.title}
            </a>
          </li>
        )}</For>
      </ol>
    </nav>
  )
}
