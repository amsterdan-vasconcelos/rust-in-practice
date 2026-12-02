import { CodeExample } from "~/components/lesson/Code"
import { Card } from "~/components/ui/card"
import { EnvironmentSetup, environmentChapters, environmentObjectives } from "~/components/lesson/EnvironmentSetup"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, objectivesSection } from "~/components/lesson/Lesson"
import { LessonLayout } from "~/components/lesson/LessonLayout"
import { LessonPagination } from "~/components/lesson/LessonPagination"
import { LessonReview } from "~/components/lesson/LessonReview"
import { usePageMetadata } from "~/usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const chapters = {
  ...environmentChapters,
  review: { id: "confira-sua-compreensao", title: "5. Confira sua compreensão" },
}

export default function SetupLesson() {
  const { lesson, total, pagination } = getLessonPage("setup")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", environmentObjectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={environmentObjectives} />
        <LessonBody>
          <Card class="grid gap-3 border border-rust-line bg-rust-tint p-4 text-ink sm:p-5">
            <p class="font-semibold">O que cada ferramenta faz nesta API</p>
            <ol class="grid gap-1">
              <li>O mise instala e seleciona as versões das ferramentas.</li>
              <li>O Cargo coordena a compilação e roda os testes.</li>
              <li>O xh envia requisições ao servidor pelo terminal.</li>
            </ol>
          </Card>
          <EnvironmentSetup exercise="criar uma conta, obter tokens e consultar suas listas" rustRequirement="Use Rust 1.94 ou superior para compilar o SQLx usado no curso." />
          <Chapter {...chapters.review}>
            <p>Com o ambiente pronto, confira se ficou claro para que serve cada ferramenta.</p>
            <p>Compare as verificações do terminal com o uso de cada ferramenta ao longo do projeto.</p>
            <CodeExample language="text" title="Da ferramenta à ação na prática">{`mise → coloca as ferramentas no terminal
cargo test → executa a suíte da API
xh → envia uma requisição HTTP à API em execução
`}</CodeExample>
            <p>Nesta aula basta validar as versões. A API que vai receber as requisições do <code>xh</code> entra mais adiante.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
