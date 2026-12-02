import { Glossary } from "../../../components/glossary/Glossary"
import { Code } from "../../../components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { LessonReview } from "../../../components/lesson/LessonReview"
import { usePageMetadata } from "../../../usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Conferir a formatação do projeto completo",
  "Executar os 128 testes e revisar o código com o Clippy"
]

const chapters = {
  chapter1: { id: "confira-esta-versao", title: "1. Confira esta versão" },
  chapter2: { id: "conclua-a-api-de-listas-e-tarefas", title: "2. Conclua a API de listas e tarefas" },
  review: { id: "confira-sua-compreensao", title: "3. Confira sua compreensão" },
}

export default function QualityLesson() {
  const { lesson, total, pagination } = getLessonPage("11-quality")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Com as rotas de listas e tarefas funcionando, faça a última conferência do projeto antes de encerrar o curso.</p>
          <Chapter {...chapters.chapter1}>
            <p>Com os arquivos desta aula no lugar, execute os comandos abaixo.</p>
            <p>Na pasta lists-and-tasks, confira a formatação, rode os testes e execute o Clippy no projeto completo.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p>O Rustfmt verifica a formatação. Se indicar diferenças, aplique cargo fmt e rode a checagem outra vez.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>A suíte completa deve terminar com 128 testes aprovados e nenhuma falha.</p>
            <Code language="bash">{`cargo clippy --all-targets -- -D warnings
`}</Code>
            <p>O Clippy analisa o código de produção e os testes. A opção -D warnings faz avisos falharem a checagem. O projeto completo deve passar sem avisos.</p>
            <Glossary terms={["cargo_commands", "tests", "clippy"]} />
          </Chapter>
          <Chapter {...chapters.chapter2}>
            <p>Você construiu duas features completas, do domínio às rotas, e conferiu o vínculo entre elas com testes. Obrigado por acompanhar o curso. Até a próxima!</p>
          </Chapter>
          <Chapter {...chapters.review}>
            <p>Antes de encerrar, confira o que cada uma das verificações confirma sobre o projeto.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
