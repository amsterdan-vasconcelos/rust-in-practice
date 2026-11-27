import { Glossary } from "../../../components/glossary/Glossary"
import { Code } from "../../../components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { usePageMetadata } from "../../../usePageMetadata"
import { breadcrumbs, getLessonPage, lessonGroups } from "./course"

const objectives = [
  "Montar o caso de uso com TursoTaskRepository",
  "Entender por que a montagem pode ser síncrona",
  "Verificar que a tarefa criada pelo serviço chega ao banco",
]

const chapters = {
  monteOServicoDeTarefas: { id: "1-monte-o-servico-de-tarefas", title: "1. Monte o serviço de tarefas" },
  escrevaOTesteDoServico: { id: "2-acrescente-e-rode-os-testes", title: "2. Escreva o teste do serviço" },
  rodeASuite: { id: "rode-a-suite-de-testes", title: "3. Rode a suíte de testes" },
  confiraSuaArvoreDeArquivos: { id: "3-confira-sua-arvore-de-arquivos", title: "4. Confira sua árvore de arquivos" },
}

export default function ServicesLesson() {
  const { lesson, total, pagination } = getLessonPage("05-services")
  usePageMetadata(lesson.title + " · API 01 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout
      breadcrumbs={breadcrumbs}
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
            <p>Vamos ligar o caso de uso ao repositório Turso em <code>TaskServices</code>, que recebe o banco já aberto.</p>
            <Subchapter id="src-features-task-infra-mod-rs" title={<code>src/features/task/infra/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/mod.rs" checkpoint>{`pub mod repositories;
pub mod services;
`}</Code>
              <p>O <code>pub mod services;</code> permite importar o grupo de serviços a partir de outra parte da API.</p>
              <Code language="rust" path="src/features/task/infra/services.rs">{`use toasty::Db;

use crate::features::task::{
    app::usecases::create_task::CreateTask,
    infra::repositories::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
}

impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository),
        }
    }
}
`}</Code>
              <p><code>TaskServices::new</code> recebe o banco aberto, cria o repositório do Turso e o entrega a <code>CreateTask::new</code>. Por isso o campo tem o tipo <code>CreateTask&lt;TursoTaskRepository&gt;</code>.</p>
              <p>O construtor monta valores. A gravação assíncrona continua em <code>execute</code>, quando chamarmos o caso de uso.</p>
            </Subchapter>
            <Glossary terms={["generics", "async"]} />
          </Chapter>
          <Chapter {...chapters.escrevaOTesteDoServico}>
            <p>Agora vamos conferir se o serviço montado consegue criar e salvar uma tarefa.</p>
            <Subchapter id="src-features-task-infra-services-rs" title={<code>src/features/task/infra/services.rs</code>}>
              <Code language="rust" path="src/features/task/infra/services.rs" checkpoint>{`use toasty::Db;

use crate::features::task::{
    app::usecases::create_task::CreateTask,
    infra::repositories::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
}

impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository),
        }
    }
}

#[cfg(test)]
mod tests {
    use crate::infra::database::turso::connection::open_database;

    use crate::features::task::infra::services::*;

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

        let mut database = database;
        let rows = toasty::sql::query("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(task.id.as_str())
            .exec(&mut database)
            .await
            .expect("a consulta deveria funcionar");

        assert_eq!(rows.len(), 1);
        let fields = rows[0].as_record_unwrap();
        assert_eq!(fields[0], toasty::stmt::Value::from(task.name));
        assert_eq!(fields[1], toasty::stmt::Value::from(task.description));
    }
}
`}</Code>
              <p>O teste passa um banco em memória ao serviço, chama <code>create.execute</code> e consulta a tabela pelo ID retornado. Assim, ele verifica se o caso de uso e o repositório foram conectados corretamente.</p>
            </Subchapter>
          </Chapter>
          <Chapter {...chapters.rodeASuite}>
            <p>Com o teste do serviço salvo, rode a suíte em <code>tasks-api</code> para conferir a montagem junto com os testes que já existiam.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>A suíte agora tem <strong>18 testes aprovados</strong>. O novo teste verifica a montagem do serviço com o banco.</p>
          </Chapter>
          <Chapter {...chapters.confiraSuaArvoreDeArquivos}>
            <p>Sua árvore de arquivos deve ficar assim.</p>
            <Code language="text">{`rust-in-practice/
└── practice/
    └── axum/
        └── tasks-api/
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
            │   │       │       └── test_repository.rs
            │   │       ├── domain/
            │   │       │   ├── mod.rs
            │   │       │   └── task.rs
            │   │       ├── infra/
            │   │       │   ├── mod.rs
            │   │       │   ├── services.rs
            │   │       │   └── repositories/
            │   │       │       ├── mod.rs
            │   │       │       └── turso/
            │   │       │           ├── mod.rs
            │   │       │           ├── save_task.rs
            │   │       │           ├── task_row.rs
            │   │       │           ├── tests/
            │   │       │           │   ├── mod.rs
            │   │       │           │   ├── saves.rs
            │   │       │           │   └── support.rs
            │   │       │           └── turso_task_repository.rs
            │   │       └── mod.rs
            │   ├── infra/
            │   │   ├── mod.rs
            │   │   └── database/
            │   │       ├── mod.rs
            │   │       └── turso/
            │   │           ├── connection.rs
            │   │           ├── mod.rs
            │   │           └── schema.sql
            │   └── main.rs
            └── target/
`}</Code>
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
