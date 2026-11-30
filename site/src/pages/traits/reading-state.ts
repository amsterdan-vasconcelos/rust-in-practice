import { createEffect, createSignal, onSettled } from "solid-js"
import { traitsReadingStorageKey } from "../../theme"
import { lessons } from "./manifest"

const knownSlugs = new Set(lessons.map(({ slug }) => slug))

function readLastLesson() {
  try {
    const last = JSON.parse(localStorage.getItem(traitsReadingStorageKey) ?? "null")?.last
    if (typeof last === "string" && knownSlugs.has(last)) return last
  } catch {
    // A fresh visit and unavailable storage both start without a saved lesson.
  }
}

export function useLastLesson(currentLesson: () => string | undefined) {
  const [last, setLast] = createSignal<string>()
  const [ready, setReady] = createSignal(false)

  onSettled(() => {
    setLast(readLastLesson())
    setReady(true)
  })

  createEffect(
    () => ready() ? currentLesson() : undefined,
    (lesson) => {
      if (!lesson || last() === lesson) return
      setLast(lesson)
      try {
        localStorage.setItem(traitsReadingStorageKey, JSON.stringify({ last: lesson }))
      } catch {
        // Navigation remains available when the browser blocks storage.
      }
    },
  )

  return last
}
