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
  "Declarar como a aplicação pede para salvar uma tarefa",
  "Entender as referências da assinatura e o retorno da operação",
  "Conectar a pasta da aplicação aos módulos da feature",
]

const chapters = {
  declareOsModulosDaAplicacao: { id: "1-declare-os-modulos-da-aplicacao", title: "1. Declare os módulos da aplicação" },
  declareOContrato: { id: "2-declare-o-contrato", title: "2. Declare o contrato" },
  confiraOProjeto: { id: "3-confira-o-projeto", title: "3. Confira o projeto" },
  confiraSuaArvoreDeArquivos: { id: "4-confira-sua-arvore-de-arquivos", title: "4. Confira sua árvore de arquivos" },
  review: { id: "confira-sua-compreensao", title: "5. Confira sua compreensão" },
}

export default function RepositoryContractLesson() {
  const { lesson, total, pagination } = getLessonPage("02-repository-contract")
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
          <p>A tarefa já sabe quais dados são válidos. Agora a aplicação precisa de uma forma de pedir que a tarefa seja salva. Vamos escrever esse contrato usando só Rust.</p>
          <p>Todos os caminhos e comandos abaixo partem de <code>tasks-api</code>. Crie ou substitua o arquivo pelo bloco completo indicado.</p>
          <Chapter {...chapters.declareOsModulosDaAplicacao}>
            <p>Vamos criar o caminho dos módulos que vai ligar a feature de tarefas à interface do repositório.</p>
            <Code language="bash">{`mkdir -p src/features/task/app/interfaces
`}</Code>
            <p>Essa pasta guarda as interfaces da aplicação. Declare os módulos até chegar ao arquivo que vai conter o contrato.</p>
            <Subchapter id="src-features-task-mod-rs" title={<code>src/features/task/mod.rs</code>}>
              <Code language="rust" path="src/features/task/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
`}</Code>
              <p>A feature agora tem aplicação e domínio. A interface usa <code>Task</code>, que continua definida em <code>domain</code>.</p>
            </Subchapter>
            <Subchapter id="src-features-task-app-mod-rs" title={<code>src/features/task/app/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/mod.rs" checkpoint>{`pub mod interfaces;
`}</Code>
              <p>O módulo <code>app</code> reúne as partes da aplicação. Ele começa com a pasta <code>interfaces</code>.</p>
            </Subchapter>
            <Subchapter id="src-features-task-app-interfaces-mod-rs" title={<code>src/features/task/app/interfaces/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/interfaces/mod.rs" checkpoint>{`pub mod task_repository;
`}</Code>
              <p>O <code>mod</code> declara o arquivo <code>task_repository.rs</code>. O <code>pub</code> permite que os outros módulos usem a trait por esse caminho.</p>
            </Subchapter>
            <Glossary terms={["crate", "modules"]} />
          </Chapter>
          <Chapter {...chapters.declareOContrato}>
            <p>A aplicação precisa pedir que uma tarefa seja salva. A trait descreve essa operação para qualquer implementação de repositório.</p>
            <Subchapter id="src-features-task-app-interfaces-task-repository-rs" title={<code>src/features/task/app/interfaces/task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/app/interfaces/task_repository.rs" checkpoint>{`use crate::features::task::domain::task::Task;

pub trait TaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String>;
}
`}</Code>
              <p>Uma trait descreve operações que um tipo deve oferecer. Qualquer repositório que implementar <code>TaskRepository</code> precisa fornecer <code>save</code>.</p>
              <ul>
                <li><code>&amp;self</code> empresta o repositório para a chamada.</li>
                <li><code>&amp;Task</code> empresta a tarefa. Quem chamou continua com ela depois da gravação.</li>
                <li><code>Ok(())</code> confirma a gravação. <code>Err(String)</code> traz a mensagem de falha.</li>
                <li><code>async fn</code> permite que uma implementação espere uma operação, por exemplo, uma gravação no banco. Nesta aula, estamos só declarando a assinatura.</li>
              </ul>
            </Subchapter>
            <Glossary terms={["trait", "as_ref", "result", "async", "ownership"]} />
          </Chapter>
          <Chapter {...chapters.confiraOProjeto}>
            <p>Rode a suíte para verificar se a declaração da trait compila junto com os testes que já existiam.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>A trait só acrescentou uma assinatura. Os <strong>9 testes do domínio</strong> continuam sendo toda a suíte deste ponto.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.confiraSuaArvoreDeArquivos}>
            <p>Sua árvore de arquivos deve ficar assim.</p>
            <Code language="text">{`tasks-api/
├── Cargo.lock
├── Cargo.toml
├── src/
│   ├── features/
│   │   ├── mod.rs
│   │   └── task/
│   │       ├── app/
│   │       │   ├── interfaces/
│   │       │   │   ├── mod.rs
│   │       │   │   └── task_repository.rs
│   │       │   └── mod.rs
│   │       ├── domain/
│   │       │   ├── mod.rs
│   │       │   ├── task.rs
│   │       │   └── tests.rs
│   │       └── mod.rs
│   └── main.rs
└── target/
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.review}>
            <p>Antes de implementar a criação, confira o que o contrato pede ao repositório.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
