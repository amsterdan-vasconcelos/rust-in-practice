import { Glossary } from "../../../components/glossary/Glossary"
import { Code } from "../../../components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { usePageMetadata } from "../../../usePageMetadata"
import { breadcrumbs, getLessonPage, lessonGroups } from "./course"

const objectives = [
  "Criar a pasta lists-and-tasks",
  "Criar uma crate binária com Cargo",
  "Executar Cargo no diretório que contém Cargo.toml"
]

const chapters = {
  crieAPastaDaApi: { id: "crie-uma-pasta-de-estudo", title: "1. Crie a pasta da API 02" },
  inicieOProjetoRust: { id: "inicie-o-projeto-rust", title: "2. Inicie o projeto Rust" },
  confiraOProjetoCriado: { id: "confira-o-projeto-criado", title: "3. Confira o projeto criado" },
  rodeOPrograma: { id: "confira-esta-versao", title: "4. Rode o programa" },
  confiraOsArquivos: { id: "confira-os-arquivos-da-aula", title: "5. Confira os arquivos da aula" },
  confiraSuaCompreensao: { id: "confira-sua-compreensao", title: "6. Confira sua compreensão" },
}

export default function ProjectLesson() {
  const { lesson, total, pagination } = getLessonPage("00-project")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout breadcrumbs={breadcrumbs} navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <Chapter {...chapters.crieAPastaDaApi}>
            <p>Você vai construir uma API de listas e tarefas do zero. Use o Rust estável atualizado. O Toasty exige Rust 1.95 ou superior. Escolha a pasta que vai receber o novo projeto e confira as versões do compilador e do Cargo.</p>
            <Code language="bash">{`rustc --version
`}</Code>
            <Code language="bash">{`cargo --version
`}</Code>
            <p>Abra o terminal onde você quer guardar o projeto. Crie uma pasta nova chamada <code>lists-and-tasks</code> e entre nela.</p>
            <Code language="bash">{`mkdir lists-and-tasks
cd lists-and-tasks
`}</Code>
          </Chapter>
          <Chapter {...chapters.inicieOProjetoRust}>
            <p>Dentro de <code>lists-and-tasks</code>, inicialize o projeto com o Cargo.</p>
            <Code language="bash">{`cargo init --bin --vcs none
`}</Code>
            <p><code>cargo init</code> prepara a pasta atual. <code>--bin</code> cria um executável com <code>src/main.rs</code>, e <code>--vcs none</code> pula a criação automática de um repositório Git. O Cargo usa <code>lists-and-tasks</code> como nome do pacote no <code>Cargo.toml</code>.</p>
            <Glossary terms={["cargo"]} />
          </Chapter>
          <Chapter {...chapters.confiraOProjetoCriado}>
            <p>O Cargo já criou os dois arquivos abaixo. Confira o nome da crate e a função que executa quando você chama o programa.</p>
            <Subchapter title={<code>src/main.rs</code>}>
              <Code language="rust" path="src/main.rs" checkpoint>{`fn main() {
    println!("Hello, world!");
}
`}</Code>
            </Subchapter>
            <Subchapter title={<code>Cargo.toml</code>}>
              <Code language="toml" path="Cargo.toml" checkpoint>{`[package]
name = "lists-and-tasks"
version = "0.1.0"
edition = "2024"

[dependencies]
`}</Code>
            </Subchapter>
            <Glossary terms={["crate"]} />
          </Chapter>
          <Chapter {...chapters.rodeOPrograma}>
            <p>Na pasta <code>lists-and-tasks</code>, compile e execute o binário para conferir que a crate está funcionando.</p>
            <Code language="bash">{`cargo run
`}</Code>
            <p>O terminal deve imprimir <code>Hello, world!</code></p>
          </Chapter>
          <Chapter {...chapters.confiraOsArquivos}>
            <p>Depois de rodar o programa, a pasta do projeto tem estes arquivos. O Cargo gera <code>Cargo.lock</code> e <code>target/</code> na primeira compilação.</p>
            <Code language="text">{`lists-and-tasks/
├── Cargo.lock
├── Cargo.toml
├── src/
│   └── main.rs
└── target/
`}</Code>
          </Chapter>
          <Chapter {...chapters.confiraSuaCompreensao}>
            <p>Em qual diretório você deve estar para o Cargo encontrar o Cargo.toml?</p>
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
