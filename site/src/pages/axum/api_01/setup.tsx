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
  usePageMetadata(lesson.title + " · API 01 · Rust em Prática", environmentObjectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={environmentObjectives} />
        <LessonBody>
          <EnvironmentSetup exercise="criar e consultar tarefas" rustRequirement="Use Rust 1.94 ou superior para compilar o SQLx usado no curso." />
          <Chapter {...chapters.review}>
            <p>Antes de criar o projeto, confira o papel do mise, do Rust e do xh nas próximas etapas.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
