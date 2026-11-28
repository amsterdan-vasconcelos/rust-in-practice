import { EnvironmentSetup, environmentChapters, environmentObjectives } from "../../../components/lesson/EnvironmentSetup"
import { Lesson, LessonBody, LessonDescription, LessonTitle, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { usePageMetadata } from "../../../usePageMetadata"
import { breadcrumbs, getLessonPage, lessonGroups } from "./course"

export default function SetupLesson() {
  const { lesson, total, pagination } = getLessonPage("setup")
  usePageMetadata(lesson.title + " · API 01 · Rust em Prática", environmentObjectives.join(". ") + ".")

  return (
    <LessonLayout breadcrumbs={breadcrumbs} navigation={lessonGroups} outline={[objectivesSection, ...Object.values(environmentChapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={environmentObjectives} />
        <LessonBody>
          <EnvironmentSetup exercise="criar e consultar tarefas" />
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
