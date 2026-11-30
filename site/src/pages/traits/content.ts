import lesson01 from "./lessons/01"
import lesson02 from "./lessons/02"
import lesson03 from "./lessons/03"
import lesson04 from "./lessons/04"
import lesson05 from "./lessons/05"
import lesson06 from "./lessons/06"
import lesson07 from "./lessons/07"
import lesson08 from "./lessons/08"
import lesson09 from "./lessons/09"
import lesson10 from "./lessons/10"
import { article, lessons } from "./manifest"
import type { LessonContent } from "./model"

const content: readonly LessonContent[] = [
  lesson01, lesson02, lesson03, lesson04, lesson05,
  lesson06, lesson07, lesson08, lesson09, lesson10,
]

export const courseLessons = lessons.map((lesson, index) => ({ ...lesson, ...content[index] }))

export const courseSections = courseLessons.flatMap((lesson) => lesson.sections.map((section) => ({
  lesson,
  section,
  href: lesson.href + "#" + section.id,
})))

export const courseGlossary = courseSections
  .flatMap(({ section, href }) => (section.terms ?? []).map((term) => ({ term, href })))
  .sort((a, b) => a.term.localeCompare(b.term, "pt-BR"))
  .filter(({ term }, index, list) => term !== list[index - 1]?.term)

export const technicalReferences = Array.from(new Map(
  courseSections.flatMap(({ section }) => (section.references ?? [])
    .filter((reference) => reference.href !== article.href)
    .map((reference) => [reference.href, reference] as const)),
).values())
