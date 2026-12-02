import { Glossary } from "../../../components/glossary/Glossary"
import { Code } from "../../../components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { LessonReview } from "../../../components/lesson/LessonReview"
import { usePageMetadata } from "../../../usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Rodar a suíte completa de testes da API",
  "Formatar o código Rust com o Cargo",
  "Conhecer o Clippy e revisar os avisos do projeto",
]

const chapters = {
  confiraOProjeto: { id: "3-confira-o-projeto", title: "Finalize a API de tarefas" },
  review: { id: "confira-sua-compreensao", title: "Confira sua compreensão" },
}

export default function QualityLesson() {
  const { lesson, total, pagination } = getLessonPage("10-quality")
  usePageMetadata(lesson.title + " · API 01 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout
      navigation={lessonGroups}
      outline={[objectivesSection, ...Object.values(chapters)]}
    >
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p id="1-leia-a-organizacao-do-http" class="scroll-mt-4">Você já consegue criar, listar, atualizar e excluir tarefas. Para encerrar o projeto, abra o terminal na raiz de <code>tasks-api</code>, onde fica o <code>Cargo.toml</code>, e rode os comandos abaixo.</p>
          <Chapter {...chapters.confiraOProjeto}>
            <p>Vamos conferir o comportamento da API, formatar o código e apresentar uma ferramenta nova para revisar o projeto.</p>
            <Subchapter id="rode-os-testes" title="Rode a suíte completa">
              <p>Ao longo das aulas, usamos <code>cargo test</code> para conferir cada etapa. Agora execute o comando sem filtro para rodar toda a suíte.</p>
              <Code language="bash">{`cargo test
`}</Code>
              <p>O Cargo compila o projeto e executa os testes do domínio, dos casos de uso, do repositório SQLite e das rotas HTTP. O resumo deve mostrar <strong>57 testes aprovados</strong> e nenhuma falha.</p>
            </Subchapter>
            <Subchapter id="formate-o-codigo" title="Formate o código Rust">
              <p>Os exemplos do curso já seguem a formatação do <code>rustfmt</code>. Use <code>cargo fmt</code> para aplicar esse mesmo padrão aos arquivos na sua cópia do projeto.</p>
              <Code language="bash">{`cargo fmt
`}</Code>
              <p>O comando ajusta a indentação, o espaçamento e as quebras de linha. É normal que ele termine sem imprimir nada. Se quiser só conferir a formatação, use <code>cargo fmt --check</code>.</p>
            </Subchapter>
            <Subchapter id="2-entenda-duas-sugestoes-do-clippy" title="Revise o projeto com o Clippy">
              <p>O Clippy é a ferramenta nova desta aula. Ele analisa o código durante a compilação e gera avisos sobre padrões que merecem revisão, como um <code>clone()</code> desnecessário. Os avisos costumam indicar o arquivo, a linha e uma forma de melhorar o trecho.</p>
              <Code language="bash">{`cargo clippy --all-targets
`}</Code>
              <p>A opção <code>--all-targets</code> inclui os alvos de teste na análise. O projeto desta aula deve passar sem avisos do Clippy. Se você fizer alguma mudança a partir de um aviso, rode <code>cargo fmt</code> e <code>cargo test</code> de novo.</p>
            </Subchapter>
            <p id="4-confira-sua-arvore-de-arquivos" class="scroll-mt-4">A API 01 está pronta. Você construiu as operações de tarefas do domínio até as rotas Axum, com persistência no SQLite e testes em cada camada. Obrigado por acompanhar o curso. Até a próxima!</p>
            <Glossary terms={["cargo_commands", "tests", "clippy"]} />
          </Chapter>
          <Chapter {...chapters.review}>
            <p>Antes de encerrar, relembre o que cada comando verifica e em que ordem você pode rodá-los.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
