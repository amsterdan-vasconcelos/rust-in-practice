import { Glossary } from "~/components/glossary/Glossary"
import { Code } from "~/components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "~/components/lesson/Lesson"
import { LessonLayout } from "~/components/lesson/LessonLayout"
import { LessonPagination } from "~/components/lesson/LessonPagination"
import { LessonReview } from "~/components/lesson/LessonReview"
import { usePageMetadata } from "~/usePageMetadata"
import { getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Passar o proprietário nas quatro operações",
  "Diferenciar lista inacessível de lista vazia"
]

const chapters = [
  { id: "crie-os-caminhos-desta-etapa", title: "1. Crie os caminhos desta etapa" },
  { id: "declare-os-modulos", title: "2. Declare os módulos" },
  { id: "feche-o-contrato-de-tarefas", title: "3. Feche o contrato de tarefas" },
  { id: "escreva-os-quatro-casos-de-uso", title: "4. Escreva os quatro casos de uso" },
  { id: "prepare-o-repositorio-em-memoria", title: "5. Prepare o repositório em memória" },
  { id: "cubra-os-resultados-dos-casos-de-uso", title: "6. Cubra os resultados dos casos de uso" },
  { id: "confira-a-etapa-antes-de-continuar", title: "7. Confira a etapa antes de continuar" },
  { id: "confira-os-arquivos-desta-aula", title: "8. Confira os arquivos desta aula" },
  { id: "confira-sua-compreensao", title: "9. Confira sua compreensão" },
] as const

export default function Api03Lesson() {
  const { lesson, total, pagination } = getLessonPage("task-application")
  usePageMetadata(lesson.title + " · API 03 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...chapters]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>A conta de Rui consegue enviar um UUID de uma lista de Lia. O caso de uso precisa encaminhar a identidade de Rui para o repositório decidir se aquela lista está acessível.</p>
          <Chapter {...chapters[0]}>
            <p>Na pasta do projeto, prepare só os diretórios dos arquivos desta aula.</p>
            <Code language="bash">{`mkdir -p src/features/task/app/interfaces
mkdir -p src/features/task/app/usecases/tests
`}</Code>
            <p>No Bash, <code>-p</code> cria também as pastas intermediárias. No PowerShell, crie os mesmos caminhos no editor ou use <code>New-Item -ItemType Directory -Force</code> para cada caminho.</p>
          </Chapter>
          <Chapter {...chapters[1]}>
            <p>Antes de preencher os arquivos, crie ou substitua integralmente as declarações na ordem abaixo. O compilador encontra os arquivos quando a etapa estiver completa.</p>
            <Subchapter title={<code>src/features/task/mod.rs</code>}>
              <Code language="rust" path="src/features/task/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>app</code>, <code>domain</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/mod.rs" checkpoint>{`pub mod interfaces;
pub mod usecases;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>interfaces</code>, <code>usecases</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/interfaces/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/interfaces/mod.rs" checkpoint>{`pub mod task_repository;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>task_repository</code>. Os módulos públicos ficam acessíveis pelo módulo pai.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/mod.rs" checkpoint>{`pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod update_task;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>create_task</code>, <code>delete_task</code>, <code>list_tasks</code>, <code>update_task</code>, <code>tests</code>. Os módulos públicos ficam acessíveis pelo módulo pai. Compile os módulos marcados com #[cfg(test)] com cargo test.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/mod.rs" checkpoint>{`mod create_task;
mod delete_task;
mod list_tasks;
mod support;
mod update_task;
`}</Code>
              <p>Esta declaração faz o Rust carregar <code>create_task</code>, <code>delete_task</code>, <code>list_tasks</code>, <code>support</code>, <code>update_task</code>.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test"]} />
          </Chapter>
          <Chapter {...chapters[2]}>
            <p>A assinatura separa quem pede a operação da tarefa ou lista que ela afeta. Os resultados representam situações como lista inacessível e tarefa inexistente.</p>
            <Subchapter title={<code>src/features/task/app/interfaces/task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/app/interfaces/task_repository.rs" checkpoint>{`use crate::{
    features::user::domain::user_id::UserId,
    features::{
        list::domain::list_id::ListId,
        task::domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
    },
    shared::pagination::Pagination,
};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum TaskRepositoryError {
    #[error("o repositório de tarefas está temporariamente ocupado")]
    Busy(#[source] Box<dyn std::error::Error + Send + Sync>),

    #[error("uma restrição de persistência foi violada")]
    ConstraintViolation(#[source] Box<dyn std::error::Error + Send + Sync>),

    #[error("não foi possível acessar o repositório de tarefas")]
    Persistence(#[source] Box<dyn std::error::Error + Send + Sync>),
}

#[derive(Debug, PartialEq, Eq)]
pub enum SaveTaskOutcome {
    Created,
    ListNotFound,
}

#[derive(Debug, PartialEq, Eq)]
pub enum DeleteTaskOutcome {
    Deleted,
    NotFound,
}

pub trait TaskRepository {
    /// Salva a tarefa somente se a lista pertencer ao usuário no momento da gravação.
    async fn save(
        &self,
        owner_id: UserId,
        task: &Task,
    ) -> Result<SaveTaskOutcome, TaskRepositoryError>;

    /// Consulta lista e tarefas no mesmo snapshot. None indica lista inexistente ou de outro usuário.
    /// Retorna até limit + 1 tarefas; uma página vazia de lista existente é Some(vec![]).
    async fn find_by_list(
        &self,
        owner_id: UserId,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Option<Vec<Task>>, TaskRepositoryError>;

    async fn update(
        &self,
        owner_id: UserId,
        id: TaskId,
        name: &TaskName,
        description: Option<&TaskDescription>,
    ) -> Result<Option<Task>, TaskRepositoryError>;

    async fn delete(
        &self,
        owner_id: UserId,
        id: TaskId,
    ) -> Result<DeleteTaskOutcome, TaskRepositoryError>;
}
`}</Code>
              <p>Este arquivo reúne os tipos e a lógica usados pelos próximos blocos do capítulo. Observe os dados que entram e o resultado que os módulos ao redor podem usar.</p>
            </Subchapter>
            <Glossary terms={["trait", "option", "result", "user_authorization"]} />
          </Chapter>
          <Chapter {...chapters[3]}>
            <p>A criação combina a lista e os dados validados. A listagem converte os itens na página. Atualização e exclusão encaminham o ID e a identidade do usuário.</p>
            <Subchapter title={<code>src/features/task/app/usecases/create_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/create_task.rs" checkpoint>{`use thiserror::Error;

use crate::{
    features::user::domain::user_id::UserId,
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::{
                SaveTaskOutcome, TaskRepository, TaskRepositoryError,
            },
            domain::{
                task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
            },
        },
    },
};

pub struct CreateTaskCommand {
    pub list_id: ListId,
    pub name: TaskName,
    pub description: Option<TaskDescription>,
}

#[derive(Debug, Error)]
pub enum CreateTaskError {
    #[error("lista não encontrada")]
    ListNotFound,

    #[error(transparent)]
    TaskRepository(#[from] TaskRepositoryError),
}

pub struct CreateTask<R> {
    repository: R,
}

impl<R: TaskRepository> CreateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        command: CreateTaskCommand,
    ) -> Result<Task, CreateTaskError> {
        let task = Task {
            id: TaskId::new(),
            list_id: command.list_id,
            name: command.name,
            description: command.description,
        };

        match self.repository.save(owner_id, &task).await? {
            SaveTaskOutcome::Created => Ok(task),
            SaveTaskOutcome::ListNotFound => Err(CreateTaskError::ListNotFound),
        }
    }
}
`}</Code>
              <p>O caso de uso recebe valores do domínio e delega a operação ao repositório com a identidade do usuário. Observe como o resultado do contrato determina o retorno.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/list_tasks.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/list_tasks.rs" checkpoint>{`use crate::{
    features::user::domain::user_id::UserId,
    features::{
        list::domain::list_id::ListId,
        task::{
            app::interfaces::task_repository::{TaskRepository, TaskRepositoryError},
            domain::task::Task,
        },
    },
    shared::pagination::{Page, Pagination},
};
use thiserror::Error;

#[derive(Debug, Error)]
pub enum ListTasksError {
    #[error("lista não encontrada")]
    ListNotFound,

    #[error(transparent)]
    TaskRepository(#[from] TaskRepositoryError),
}

pub struct ListTasks<R> {
    repository: R,
}

impl<R: TaskRepository> ListTasks<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Page<Task>, ListTasksError> {
        let items = self
            .repository
            .find_by_list(owner_id, list_id, pagination)
            .await?
            .ok_or(ListTasksError::ListNotFound)?;
        Ok(Page::from_fetched(items, pagination))
    }
}
`}</Code>
              <p>O caso de uso recebe valores do domínio e delega a operação ao repositório com a identidade do usuário. Observe como o resultado do contrato determina o retorno.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/update_task.rs" checkpoint>{`use crate::{
    features::task::{
        app::interfaces::task_repository::{TaskRepository, TaskRepositoryError},
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
        },
    },
    features::user::domain::user_id::UserId,
};

pub struct UpdateTaskCommand {
    pub name: TaskName,
    pub description: Option<TaskDescription>,
}

pub struct UpdateTask<R> {
    repository: R,
}

impl<R: TaskRepository> UpdateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        id: TaskId,
        command: UpdateTaskCommand,
    ) -> Result<Option<Task>, TaskRepositoryError> {
        self.repository
            .update(owner_id, id, &command.name, command.description.as_ref())
            .await
    }
}
`}</Code>
              <p>O caso de uso recebe valores do domínio e delega a operação ao repositório com a identidade do usuário. Observe como o resultado do contrato determina o retorno.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/delete_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/delete_task.rs" checkpoint>{`use crate::{
    features::task::{
        app::interfaces::task_repository::{
            DeleteTaskOutcome, TaskRepository, TaskRepositoryError,
        },
        domain::task_id::TaskId,
    },
    features::user::domain::user_id::UserId,
};

pub struct DeleteTask<R> {
    repository: R,
}

impl<R: TaskRepository> DeleteTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        owner_id: UserId,
        id: TaskId,
    ) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
        self.repository.delete(owner_id, id).await
    }
}
`}</Code>
              <p>O caso de uso recebe valores do domínio e delega a operação ao repositório com a identidade do usuário. Observe como o resultado do contrato determina o retorno.</p>
            </Subchapter>
            <Glossary terms={["generics", "pagination", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters[4]}>
            <p>Use o mesmo contrato que chegará ao SQLite. O dublê dá uma forma de causar falhas, simular ausência e testar as operações sem abrir o banco.</p>
            <Subchapter title={<code>src/features/task/app/usecases/tests/support.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/support.rs" checkpoint>{`use std::sync::{Arc, Mutex};

use crate::{
    features::{
        list::domain::list_id::ListId,
        task::{
            app::{
                interfaces::task_repository::{
                    DeleteTaskOutcome, SaveTaskOutcome, TaskRepository, TaskRepositoryError,
                },
                usecases::create_task::CreateTaskCommand,
            },
            domain::{
                task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
            },
        },
        user::domain::user_id::UserId,
    },
    shared::pagination::Pagination,
};

#[derive(Clone)]
pub struct InMemoryTaskRepository {
    list_id: ListId,
    pub tasks: Arc<Mutex<Vec<Task>>>,
    pub unavailable: bool,
}

impl InMemoryTaskRepository {
    pub fn new(list_id: ListId) -> Self {
        Self {
            list_id,
            tasks: Arc::new(Mutex::new(Vec::new())),
            unavailable: false,
        }
    }
}

impl TaskRepository for InMemoryTaskRepository {
    async fn save(&self, _: UserId, task: &Task) -> Result<SaveTaskOutcome, TaskRepositoryError> {
        if self.unavailable {
            return Err(persistence_error());
        }
        if task.list_id != self.list_id {
            return Ok(SaveTaskOutcome::ListNotFound);
        }
        self.tasks.lock().unwrap().push(task.clone());
        Ok(SaveTaskOutcome::Created)
    }

    async fn find_by_list(
        &self,
        _: UserId,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
        if self.unavailable {
            return Err(persistence_error());
        }
        if list_id != self.list_id {
            return Ok(None);
        }
        let mut tasks = self.tasks.lock().unwrap().clone();
        tasks.sort_by_key(|task| (task.name.as_str().to_owned(), task.id.to_string()));
        Ok(Some(
            tasks
                .into_iter()
                .skip(pagination.offset() as usize)
                .take(pagination.fetch_limit() as usize)
                .collect(),
        ))
    }

    async fn update(
        &self,
        _: UserId,
        id: TaskId,
        name: &TaskName,
        description: Option<&TaskDescription>,
    ) -> Result<Option<Task>, TaskRepositoryError> {
        if self.unavailable {
            return Err(persistence_error());
        }
        let mut tasks = self.tasks.lock().unwrap();
        let Some(task) = tasks.iter_mut().find(|task| task.id == id) else {
            return Ok(None);
        };
        task.name = name.clone();
        task.description = description.cloned();
        Ok(Some(task.clone()))
    }

    async fn delete(
        &self,
        _: UserId,
        id: TaskId,
    ) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
        if self.unavailable {
            return Err(persistence_error());
        }
        let mut tasks = self.tasks.lock().unwrap();
        let before = tasks.len();
        tasks.retain(|task| task.id != id);
        Ok(if tasks.len() != before {
            DeleteTaskOutcome::Deleted
        } else {
            DeleteTaskOutcome::NotFound
        })
    }
}

pub fn command(list_id: ListId, name: &str) -> CreateTaskCommand {
    CreateTaskCommand {
        list_id,
        name: TaskName::try_from(name.to_owned()).unwrap(),
        description: Some(TaskDescription::try_from("Descrição".to_owned()).unwrap()),
    }
}

pub fn task(list_id: ListId, name: &str) -> Task {
    let command = command(list_id, name);
    Task {
        id: TaskId::new(),
        list_id,
        name: command.name,
        description: command.description,
    }
}

fn persistence_error() -> TaskRepositoryError {
    TaskRepositoryError::Persistence(Box::new(std::io::Error::other("falha simulada")))
}

pub fn assert_persistence_source(error: &TaskRepositoryError) {
    assert!(matches!(error, TaskRepositoryError::Persistence(_)));
    let source = std::error::Error::source(error).expect("a causa deveria ser preservada");
    let source = source
        .downcast_ref::<std::io::Error>()
        .expect("a causa original deveria manter seu tipo");
    assert_eq!(source.to_string(), "falha simulada");
}
`}</Code>
              <p>O fake guarda as tarefas e uma lista conhecida. Ele pode devolver ausência ou falha técnica sob controle do teste. Clone duplica o handle Arc, então o caso de uso e o teste enxergam o mesmo conteúdo protegido pelo Mutex.</p>
            </Subchapter>
            <Glossary terms={["test_double", "arc", "mutex"]} />
          </Chapter>
          <Chapter {...chapters[5]}>
            <p>Com o apoio pronto, confira criação, listagem, atualização e exclusão. Esses testes verificam a camada de aplicação antes de acrescentar consultas reais.</p>
            <Subchapter title={<code>src/features/task/app/usecases/tests/create_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/create_task.rs" checkpoint>{`use crate::{
    features::{
        list::domain::list_id::ListId,
        task::app::usecases::{
            create_task::{CreateTask, CreateTaskError},
            tests::support::{InMemoryTaskRepository, assert_persistence_source, command},
        },
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn creates_and_saves_task_with_description() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let created = CreateTask::new(repository.clone())
        .execute(test_user_id(), command(list_id, "Estudar"))
        .await
        .unwrap();
    assert_eq!(created.list_id, list_id);
    assert_eq!(created.name.as_str(), "Estudar");
    assert_eq!(
        created.description.as_ref().map(|value| value.as_str()),
        Some("Descrição")
    );
    let saved = repository.tasks.lock().unwrap();
    assert_eq!(saved.len(), 1);
    assert_eq!(saved[0].id, created.id);
    assert_eq!(saved[0].name, created.name);
    assert_eq!(saved[0].description, created.description);
}

#[tokio::test]
async fn creates_task_without_description() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let mut input = command(list_id, "Estudar");
    input.description = None;
    let created = CreateTask::new(repository.clone())
        .execute(test_user_id(), input)
        .await
        .unwrap();
    assert!(created.description.is_none());
    let saved = repository.tasks.lock().unwrap();
    assert_eq!(saved.len(), 1);
    assert_eq!(saved[0].id, created.id);
    assert!(saved[0].description.is_none());
}

#[tokio::test]
async fn missing_list_is_a_business_error_without_saving() {
    let repository = InMemoryTaskRepository::new(ListId::new());
    let result = CreateTask::new(repository.clone())
        .execute(test_user_id(), command(ListId::new(), "Estudar"))
        .await;
    assert!(matches!(result, Err(CreateTaskError::ListNotFound)));
    assert!(repository.tasks.lock().unwrap().is_empty());
}

#[tokio::test]
async fn persistence_failure_is_not_reported_as_missing_list() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    repository.unavailable = true;
    let result = CreateTask::new(repository.clone())
        .execute(test_user_id(), command(list_id, "Estudar"))
        .await;
    match result {
        Err(CreateTaskError::TaskRepository(error)) => assert_persistence_source(&error),
        other => panic!("falha de persistência deveria manter sua categoria: {other:?}"),
    }
    assert!(repository.tasks.lock().unwrap().is_empty());
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>creates_and_saves_task_with_description</code>, <code>creates_task_without_description</code>, <code>missing_list_is_a_business_error_without_saving</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/tests/delete_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/delete_task.rs" checkpoint>{`use crate::{
    features::{
        list::domain::list_id::ListId,
        task::{
            app::{
                interfaces::task_repository::{DeleteTaskOutcome, TaskRepository},
                usecases::{
                    delete_task::DeleteTask,
                    tests::support::{InMemoryTaskRepository, assert_persistence_source, task},
                },
            },
            domain::task_id::TaskId,
        },
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn deletes_only_requested_task_and_repeating_returns_not_found() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let first = task(list_id, "Primeira");
    let other = task(list_id, "Outra");
    repository.save(test_user_id(), &first).await.unwrap();
    repository.save(test_user_id(), &other).await.unwrap();
    let usecase = DeleteTask::new(repository.clone());
    assert_eq!(
        usecase.execute(test_user_id(), first.id).await.unwrap(),
        DeleteTaskOutcome::Deleted
    );
    assert_eq!(
        usecase.execute(test_user_id(), first.id).await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 1);
    assert_eq!(stored[0].id, other.id);
}

#[tokio::test]
async fn missing_task_returns_not_found_without_changing_others() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let other = task(list_id, "Outra");
    repository.save(test_user_id(), &other).await.unwrap();
    assert_eq!(
        DeleteTask::new(repository.clone())
            .execute(test_user_id(), TaskId::new())
            .await
            .unwrap(),
        DeleteTaskOutcome::NotFound
    );
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 1);
    assert_eq!(stored[0].id, other.id);
}

#[tokio::test]
async fn propagates_repository_failure_without_deleting() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    repository.save(test_user_id(), &original).await.unwrap();
    repository.unavailable = true;
    let result = DeleteTask::new(repository.clone())
        .execute(test_user_id(), original.id)
        .await;
    assert_persistence_source(&result.unwrap_err());
    assert_eq!(repository.tasks.lock().unwrap()[0].id, original.id);
}
`}</Code>
              <p>Este arquivo verifica 3 cenários, entre eles <code>deletes_only_requested_task_and_repeating_returns_not_found</code>, <code>missing_task_returns_not_found_without_changing_others</code>, <code>propagates_repository_failure_without_deleting</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/tests/list_tasks.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/list_tasks.rs" checkpoint>{`use crate::{
    features::{
        list::domain::list_id::ListId,
        task::app::{
            interfaces::task_repository::TaskRepository,
            usecases::{
                list_tasks::{ListTasks, ListTasksError},
                tests::support::{InMemoryTaskRepository, assert_persistence_source, task},
            },
        },
    },
    shared::{pagination::Pagination, test_support::test_user_id},
};

#[tokio::test]
async fn existing_list_without_tasks_returns_empty_page() {
    let list_id = ListId::new();
    let page = ListTasks::new(InMemoryTaskRepository::new(list_id))
        .execute(test_user_id(), list_id, Pagination::default())
        .await
        .unwrap();
    assert!(page.items.is_empty());
    assert!(!page.has_more);
}

#[tokio::test]
async fn applies_offset_and_detects_next_page() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let mut ids = Vec::new();
    for name in ["A", "B", "C"] {
        let task = task(list_id, name);
        repository.save(test_user_id(), &task).await.unwrap();
        ids.push(task.id);
    }
    let page = ListTasks::new(repository)
        .execute(test_user_id(), list_id, Pagination::new(1, 1).unwrap())
        .await
        .unwrap();
    assert_eq!(page.items.len(), 1);
    assert_eq!(page.items[0].id, ids[1]);
    assert!(page.has_more);
    assert_eq!(page.pagination.limit(), 1);
    assert_eq!(page.pagination.offset(), 1);
}

#[tokio::test]
async fn missing_list_is_a_business_error() {
    let result = ListTasks::new(InMemoryTaskRepository::new(ListId::new()))
        .execute(test_user_id(), ListId::new(), Pagination::default())
        .await;
    assert!(matches!(result, Err(ListTasksError::ListNotFound)));
}

#[tokio::test]
async fn persistence_failure_is_not_reported_as_missing_list() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    repository.unavailable = true;
    let result = ListTasks::new(repository)
        .execute(test_user_id(), list_id, Pagination::default())
        .await;
    match result {
        Err(ListTasksError::TaskRepository(error)) => assert_persistence_source(&error),
        other => panic!("falha de persistência deveria manter sua categoria: {other:?}"),
    }
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>existing_list_without_tasks_returns_empty_page</code>, <code>applies_offset_and_detects_next_page</code>, <code>missing_list_is_a_business_error</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/tests/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/update_task.rs" checkpoint>{`use crate::{
    features::{
        list::domain::list_id::ListId,
        task::{
            app::{
                interfaces::task_repository::TaskRepository,
                usecases::{
                    tests::support::{InMemoryTaskRepository, assert_persistence_source, task},
                    update_task::{UpdateTask, UpdateTaskCommand},
                },
            },
            domain::{task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
        },
    },
    shared::test_support::test_user_id,
};

#[tokio::test]
async fn updates_only_requested_task_and_preserves_identity() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    let other = task(list_id, "Outra");
    repository.save(test_user_id(), &original).await.unwrap();
    repository.save(test_user_id(), &other).await.unwrap();
    let updated = UpdateTask::new(repository.clone())
        .execute(
            test_user_id(),
            original.id,
            UpdateTaskCommand {
                name: TaskName::try_from("Revisar".to_string()).unwrap(),
                description: Some(TaskDescription::try_from("Nova descrição".to_string()).unwrap()),
            },
        )
        .await
        .unwrap()
        .unwrap();
    assert_eq!(updated.id, original.id);
    assert_eq!(updated.list_id, list_id);
    assert_eq!(updated.name.as_str(), "Revisar");
    assert_eq!(
        updated.description.as_ref().map(|value| value.as_str()),
        Some("Nova descrição")
    );
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 2);
    assert_eq!(stored[0].name, updated.name);
    assert_eq!(stored[0].description, updated.description);
    assert_eq!(stored[1].id, other.id);
    assert_eq!(stored[1].name, other.name);
    assert_eq!(stored[1].description, other.description);
}

#[tokio::test]
async fn removes_previous_description() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    repository.save(test_user_id(), &original).await.unwrap();
    let updated = UpdateTask::new(repository.clone())
        .execute(
            test_user_id(),
            original.id,
            UpdateTaskCommand {
                name: original.name.clone(),
                description: None,
            },
        )
        .await
        .unwrap()
        .unwrap();
    assert!(updated.description.is_none());
    assert!(repository.tasks.lock().unwrap()[0].description.is_none());
}

#[tokio::test]
async fn missing_task_returns_none_without_inserting() {
    let repository = InMemoryTaskRepository::new(ListId::new());
    let result = UpdateTask::new(repository.clone())
        .execute(
            test_user_id(),
            TaskId::new(),
            UpdateTaskCommand {
                name: TaskName::try_from("Nome".to_string()).unwrap(),
                description: None,
            },
        )
        .await
        .unwrap();
    assert!(result.is_none());
    assert!(repository.tasks.lock().unwrap().is_empty());
}

#[tokio::test]
async fn propagates_repository_failure_without_changing_task() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    repository.save(test_user_id(), &original).await.unwrap();
    repository.unavailable = true;
    let result = UpdateTask::new(repository.clone())
        .execute(
            test_user_id(),
            original.id,
            UpdateTaskCommand {
                name: TaskName::try_from("Novo".to_string()).unwrap(),
                description: None,
            },
        )
        .await;
    assert_persistence_source(&result.unwrap_err());
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 1);
    assert_eq!(stored[0].name, original.name);
    assert_eq!(stored[0].description, original.description);
}
`}</Code>
              <p>Este arquivo verifica 4 cenários, entre eles <code>updates_only_requested_task_and_preserves_identity</code>, <code>removes_previous_description</code>, <code>missing_task_returns_none_without_inserting</code>. Leia os valores preparados no início de cada teste e compare com as condições exigidas pelos asserts.</p>
            </Subchapter>
            <Glossary terms={["tests", "cfg_test", "option", "pagination"]} />
          </Chapter>
          <Chapter {...chapters[6]}>
            <p>Na pasta que contém Cargo.toml, rode a suíte cumulativa. Os casos já escritos continuam valendo enquanto novas camadas são ligadas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>Ao terminar esta aula, o total esperado é de 74 testes aprovados. Use as mensagens do compilador para conferir o caminho e a declaração de qualquer módulo faltante.</p>
            <Glossary terms={["tests", "cargo_commands"]} />
          </Chapter>
          <Chapter {...chapters[7]}>
            <p>Use esta árvore para conferir o nome e a localização dos arquivos que você editou nesta etapa.</p>
            <Code language="text">{`src/features/task/
└── mod.rs
src/features/task/app/
└── mod.rs
src/features/task/app/interfaces/
├── mod.rs
└── task_repository.rs
src/features/task/app/usecases/
├── create_task.rs
├── delete_task.rs
├── list_tasks.rs
├── mod.rs
└── update_task.rs
src/features/task/app/usecases/tests/
├── create_task.rs
├── delete_task.rs
├── list_tasks.rs
├── mod.rs
├── support.rs
└── update_task.rs
`}</Code>
          </Chapter>
          <Chapter {...chapters[8]}>
            <p>Relembre por que o código desta etapa foi organizado assim. Escolha uma opção e confirme para ver a explicação.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
