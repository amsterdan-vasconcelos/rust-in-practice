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
  "Provar que serviços de criação e listagem compartilham o banco",
  "Preparar integração com o estado HTTP"
]

const chapters = {
  chapter1: { id: "monte-e-teste-os-servicos-de-tarefas", title: "1. Monte e teste os serviços de tarefas" },
  chapter2: { id: "confira-esta-versao", title: "2. Confira esta versão" },
  chapter3: { id: "confira-os-arquivos-da-aula", title: "3. Confira os arquivos da aula" },
  chapter4: { id: "confira-sua-compreensao", title: "4. Confira sua compreensão" },
}

export default function TaskServicesLesson() {
  const { lesson, total, pagination } = getLessonPage("09-task-services")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Continue na pasta lists-and-tasks, a mesma que você criou no começo do curso. Crie os arquivos novos e substitua o conteúdo inteiro dos arquivos já existentes pelos blocos indicados.</p>
          <Chapter {...chapters.chapter1}>
            <p>TaskServices entrega o mesmo banco aos casos de uso por meio dos clones do repositório. O teste cria uma lista, grava uma tarefa pelo serviço e consulta as tarefas para conferir a montagem.</p>
            <Subchapter title={<code>src/features/task/infra/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/mod.rs" checkpoint>{`pub mod repositories;
pub mod services;
`}</Code>
              <p>O módulo <code>services</code> passa a ser público para que o estado HTTP possa construir <code>TaskServices</code> com o repositório já disponível.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/infra/services.rs</code>}>
              <Code language="rust" path="src/features/task/infra/services.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::task::{
    app::usecases::{
        create_task::CreateTask, delete_task::DeleteTask, list_tasks::ListTasks,
        update_task::UpdateTask,
    },
    infra::repositories::sqlite::sqlite_task_repository::SqliteTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<SqliteTaskRepository>,
    pub list: ListTasks<SqliteTaskRepository>,
    pub update: UpdateTask<SqliteTaskRepository>,
    pub delete: DeleteTask<SqliteTaskRepository>,
}

impl TaskServices {
    pub fn new(database: SqlitePool) -> Self {
        let repository = SqliteTaskRepository::new(database);

        Self {
            create: CreateTask::new(repository.clone()),
            list: ListTasks::new(repository.clone()),
            update: UpdateTask::new(repository.clone()),
            delete: DeleteTask::new(repository),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::{
        features::{
            list::{domain::list_name::ListName, infra::services::ListServices},
            task::{
                app::usecases::create_task::CreateTaskCommand, domain::task_name::TaskName,
                infra::services::*,
            },
        },
        infra::database::sqlite::connection::open_database,
    };

    #[tokio::test]
    async fn create_and_list_services_share_the_same_database() {
        let database = open_database(":memory:").await.unwrap();
        let lists = ListServices::new(database.clone());
        let list = lists
            .create
            .execute(ListName::try_from("Escola".to_string()).unwrap())
            .await
            .unwrap();
        let services = TaskServices::new(database);
        let created = services
            .create
            .execute(CreateTaskCommand {
                list_id: list.id,
                name: TaskName::try_from("Estudar".to_string()).unwrap(),
                description: None,
            })
            .await
            .unwrap();
        let page = services
            .list
            .execute(list.id, Default::default())
            .await
            .unwrap();
        assert_eq!(page.items.len(), 1);
        assert_eq!(page.items[0].id, created.id);
        assert_eq!(page.items[0].list_id, list.id);
        assert_eq!(page.items[0].name, created.name);
        assert_eq!(page.items[0].description, created.description);
        assert!(!page.has_more);
    }
}
`}</Code>
              <p><code>TaskServices::new</code> repassa o mesmo banco aos casos de uso. O teste cria uma tarefa e a encontra pelo serviço de listagem, confirmando que ambos usam a mesma base.</p>
            </Subchapter>
            <Glossary terms={["clone", "generics", "trait", "sqlx", "memory_db", "sql_parameters", "tokio", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.chapter2}>
            <p>Com os arquivos desta aula no lugar, execute os comandos abaixo.</p>
            <p>Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p><code>--check</code> pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resultado esperado é 103 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter3}>
            <p>Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.</p>
            <Code language="text">{`lists-and-tasks/
└── src/
    └── features/
        └── task/
            └── infra/
                ├── mod.rs
                └── services.rs
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter4}>
            <p>Antes de expor as tarefas, revise como os casos de uso recebem o repositório concreto.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
