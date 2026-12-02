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
  "Montar o caso de uso com SqliteTaskRepository",
  "Entender por que a montagem pode ser síncrona",
  "Verificar que a tarefa criada pelo serviço chega ao banco",
]

const chapters = {
  monteOServicoDeTarefas: { id: "1-monte-o-servico-de-tarefas", title: "1. Monte o serviço de tarefas" },
  escrevaOTesteDoServico: { id: "2-acrescente-e-rode-os-testes", title: "2. Escreva o teste do serviço" },
  rodeASuite: { id: "rode-a-suite-de-testes", title: "3. Rode a suíte de testes" },
  confiraSuaArvoreDeArquivos: { id: "3-confira-sua-arvore-de-arquivos", title: "4. Confira sua árvore de arquivos" },
  review: { id: "confira-sua-compreensao", title: "5. Confira sua compreensão" },
}

export default function ServicesLesson() {
  const { lesson, total, pagination } = getLessonPage("05-services")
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
          <p>O caso de uso e o repositório já existem. Vamos juntar os dois em um serviço que a camada HTTP poderá receber na próxima aula.</p>
          <p>Todos os caminhos e comandos abaixo partem de <code>tasks-api</code>. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.</p>
          <Chapter {...chapters.monteOServicoDeTarefas}>
            <p>Vamos ligar o caso de uso ao repositório SQLite em <code>TaskServices</code>, que recebe o banco já aberto.</p>
            <Subchapter id="src-features-task-infra-mod-rs" title={<code>src/features/task/infra/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/mod.rs" checkpoint>{`pub mod repositories;
pub mod services;
`}</Code>
              <p>O <code>pub mod services;</code> permite importar o grupo de serviços a partir de outra parte da API.</p>
              <Code language="rust" path="src/features/task/infra/services.rs">{`use sqlx::SqlitePool;

use crate::features::task::{
    app::usecases::create_task::CreateTask,
    infra::repositories::sqlite::sqlite_task_repository::SqliteTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<SqliteTaskRepository>,
}

impl TaskServices {
    pub fn new(database: SqlitePool) -> Self {
        let repository = SqliteTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository),
        }
    }
}
`}</Code>
              <p><code>TaskServices::new</code> recebe o banco aberto, cria o repositório SQLite e o entrega a <code>CreateTask::new</code>. Por isso o campo tem o tipo <code>CreateTask&lt;SqliteTaskRepository&gt;</code>.</p>
              <p>O construtor monta valores. A gravação assíncrona continua em <code>execute</code>, quando chamarmos o caso de uso.</p>
            </Subchapter>
            <Glossary terms={["generics", "async", "ownership", "sqlx"]} />
          </Chapter>
          <Chapter {...chapters.escrevaOTesteDoServico}>
            <p>Agora vamos conferir se o serviço montado consegue criar e salvar uma tarefa.</p>
            <Subchapter id="src-features-task-infra-services-rs" title={<code>src/features/task/infra/services.rs</code>}>
              <Code language="rust" path="src/features/task/infra/services.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::task::{
    app::usecases::create_task::CreateTask,
    infra::repositories::sqlite::sqlite_task_repository::SqliteTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<SqliteTaskRepository>,
}

impl TaskServices {
    pub fn new(database: SqlitePool) -> Self {
        let repository = SqliteTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::{
        features::task::infra::services::TaskServices,
        infra::database::sqlite::connection::open_database,
    };

    #[tokio::test]
    async fn creates_and_persists_task_through_services() {
        let database = open_database(":memory:")
            .await
            .expect("o banco deveria abrir");

        let services = TaskServices::new(database.clone());

        let task = services
            .create
            .execute(
                "  Estudar Rust  ".to_string(),
                Some("Ler sobre ownership".to_string()),
            )
            .await
            .expect("a tarefa deveria ser criada");

        assert_eq!(task.name, "Estudar Rust");

        let (name, description): (String, Option<String>) =
            sqlx::query_as("SELECT name, description FROM tasks WHERE id = ?1")
                .bind(task.id.as_str())
                .fetch_one(&database)
                .await
                .expect("a consulta deveria funcionar");

        assert_eq!(name, task.name);
        assert_eq!(description, task.description);
    }
}
`}</Code>
              <p>O teste passa um banco em memória ao serviço, chama <code>create.execute</code> e consulta a tabela pelo ID retornado. Assim, ele verifica se o caso de uso e o repositório foram conectados corretamente.</p>
            </Subchapter>
            <Glossary terms={["memory_db", "tokio", "tests", "unwrap", "sql_parameters", "clone"]} />
          </Chapter>
          <Chapter {...chapters.rodeASuite}>
            <p>Com o teste do serviço salvo, rode a suíte em <code>tasks-api</code> para conferir a montagem junto com os testes que já existiam.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>A suíte agora tem <strong>18 testes aprovados</strong>. O novo teste verifica a montagem do serviço com o banco.</p>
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
│   │       │   ├── mod.rs
│   │       │   └── usecases/
│   │       │       ├── create_task.rs
│   │       │       ├── mod.rs
│   │       │       └── tests/
│   │       │           ├── create_task.rs
│   │       │           ├── mod.rs
│   │       │           └── support.rs
│   │       ├── domain/
│   │       │   ├── mod.rs
│   │       │   ├── task.rs
│   │       │   └── tests.rs
│   │       ├── infra/
│   │       │   ├── mod.rs
│   │       │   ├── repositories/
│   │       │   │   ├── mod.rs
│   │       │   │   └── sqlite/
│   │       │   │       ├── mod.rs
│   │       │   │       ├── save_task.rs
│   │       │   │       ├── sqlite_task_repository.rs
│   │       │   │       └── tests/
│   │       │   │           ├── mod.rs
│   │       │   │           ├── saves.rs
│   │       │   │           └── support.rs
│   │       │   └── services.rs
│   │       └── mod.rs
│   ├── infra/
│   │   ├── database/
│   │   │   ├── mod.rs
│   │   │   └── sqlite/
│   │   │       ├── connection.rs
│   │   │       ├── mod.rs
│   │   │       └── schema.sql
│   │   └── mod.rs
│   └── main.rs
└── target/
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.review}>
            <p>Antes de ligar o HTTP, confira como a montagem entrega o repositório ao caso de uso.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
