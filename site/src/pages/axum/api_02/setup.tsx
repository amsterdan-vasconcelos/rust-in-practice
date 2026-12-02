import { EnvironmentSetup, environmentChapters, environmentObjectives } from "../../../components/lesson/EnvironmentSetup"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { LessonReview } from "../../../components/lesson/LessonReview"
import { usePageMetadata } from "../../../usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const chapters = {
  ...environmentChapters,
  review: { id: "confira-sua-compreensao", title: "5. Confira sua compreensão" },
}

export default function SetupLesson() {
  const { lesson, total, pagination } = getLessonPage("setup")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", environmentObjectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={environmentObjectives} />
        <LessonBody>
          <EnvironmentSetup exercise="criar e consultar listas" rustRequirement="Use Rust 1.94 ou superior para compilar o SQLx usado no curso." />
          <Chapter {...chapters.review}>
            <p>Antes de criar o projeto, retome como cada uma das ferramentas será usada nas aulas.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
