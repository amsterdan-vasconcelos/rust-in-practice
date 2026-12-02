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
  "Distinguir lista ausente de falha técnica",
  "Testar cada operação separadamente",
  "Simular falhas sem SQLite"
]

const chapters = {
  chapter1: { id: "declare-os-modulos-e-defina-o-contrato", title: "1. Defina a interface do repositório de tarefas" },
  chapter2: { id: "implemente-os-casos-de-uso", title: "2. Implemente criação e listagem" },
  implementTaskWrites: { id: "implemente-atualizacao-e-exclusao", title: "3. Implemente atualização e exclusão" },
  chapter3: { id: "prepare-o-repositorio-em-memoria", title: "4. Declare os módulos de teste" },
  buildTaskDouble: { id: "monte-o-repositorio-em-memoria", title: "5. Monte o repositório em memória" },
  chapter4: { id: "teste-criacao-e-listagem", title: "6. Crie tarefas nos testes" },
  testTaskList: { id: "teste-list-task", title: "7. Teste a listagem" },
  chapter5: { id: "teste-atualizacao-e-exclusao", title: "8. Teste a atualização" },
  testTaskDelete: { id: "teste-delete-task", title: "9. Teste a exclusão" },
  chapter6: { id: "confira-esta-versao", title: "10. Confira esta versão" },
  chapter7: { id: "confira-os-arquivos-da-aula", title: "11. Confira os arquivos da aula" },
  chapter8: { id: "confira-sua-compreensao", title: "12. Confira sua compreensão" },
}

export default function TaskApplicationLesson() {
  const { lesson, total, pagination } = getLessonPage("07-task-application")
  usePageMetadata(lesson.title + " · API 02 · Rust em Prática", objectives.join(". ") + ".")

  return (
    <LessonLayout navigation={lessonGroups} outline={[objectivesSection, ...Object.values(chapters)]}>
      <Lesson>
        <LessonTitle number={lesson.number} total={total}>{lesson.title}</LessonTitle>
        <LessonDescription items={objectives} />
        <LessonBody>
          <p>Continue na pasta lists-and-tasks, a mesma que você criou no começo do curso. Crie os arquivos novos e substitua o conteúdo inteiro dos arquivos já existentes pelos blocos indicados.</p>
          <Chapter {...chapters.chapter1}>
            <p>O contrato de tarefas distingue lista ausente, tarefa ausente e falha de persistência. Comece pela interface que todos os casos de uso vão chamar.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/task/app/interfaces
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/task/app/interfaces</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Declare <code>app</code>, depois <code>interfaces</code> e <code>task_repository</code>. Por enquanto, <code>app/mod.rs</code> declara apenas <code>interfaces</code>.</p>
            <Subchapter title={<code>src/features/task/mod.rs</code>}>
              <Code language="rust" path="src/features/task/mod.rs" checkpoint>{`pub mod app;
pub mod domain;
`}</Code>
              <p>O novo módulo <code>app</code> reúne os contratos e os casos de uso da feature de tarefas.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/mod.rs">{`pub mod interfaces;
`}</Code>
              <p>Neste passo, a aplicação expõe somente <code>interfaces</code>, onde fica o contrato do repositório.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/interfaces/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/interfaces/mod.rs" checkpoint>{`pub mod task_repository;
`}</Code>
              <p>O módulo público <code>task_repository</code> deixa o contrato e os tipos de resultado disponíveis para os casos de uso e os adaptadores.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/interfaces/task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/app/interfaces/task_repository.rs" checkpoint>{`use crate::{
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
    Busy,

    #[error("uma restrição de persistência foi violada")]
    ConstraintViolation,

    #[error("não foi possível acessar o repositório de tarefas")]
    Persistence,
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
    /// Salva a tarefa somente se a lista existir no momento da gravação.
    async fn save(&self, task: &Task) -> Result<SaveTaskOutcome, TaskRepositoryError>;

    /// Consulta lista e tarefas no mesmo snapshot: None indica lista inexistente.
    /// Retorna até limit + 1 tarefas; uma página vazia de lista existente é Some(vec![]).
    async fn find_by_list(
        &self,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Option<Vec<Task>>, TaskRepositoryError>;

    async fn update(
        &self,
        id: TaskId,
        name: &TaskName,
        description: Option<&TaskDescription>,
    ) -> Result<Option<Task>, TaskRepositoryError>;

    async fn delete(&self, id: TaskId) -> Result<DeleteTaskOutcome, TaskRepositoryError>;
}
`}</Code>
              <p>Na listagem por lista, None indica que a lista não existe. Some com um vetor vazio indica que existe, mas não há itens para devolver naquela página.</p>
            </Subchapter>
            <Glossary terms={["modules", "trait", "enum_match", "thiserror", "result", "option", "async", "pagination"]} />
          </Chapter>
          <Chapter {...chapters.chapter2}>
            <p>Com o contrato definido, declare os quatro casos de uso. Implemente primeiro a criação e a listagem, que recebem o identificador da lista.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/task/app/usecases
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/task/app/usecases</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Atualize <code>app/mod.rs</code> para registrar <code>usecases</code> e declare os quatro módulos de produção.</p>
            <Subchapter title={<code>src/features/task/app/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/mod.rs" checkpoint>{`pub mod interfaces;
pub mod usecases;
`}</Code>
              <p>Com o contrato pronto, exponha <code>usecases</code> junto de <code>interfaces</code> para registrar as operações da aplicação.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/mod.rs">{`pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod update_task;
`}</Code>
              <p>As quatro declarações registram criação, exclusão, listagem e atualização. A suíte de testes será registrada nesta mesma árvore depois que os casos de uso estiverem implementados.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/create_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/create_task.rs" checkpoint>{`use thiserror::Error;

use crate::features::{
    list::domain::list_id::ListId,
    task::{
        app::interfaces::task_repository::{SaveTaskOutcome, TaskRepository, TaskRepositoryError},
        domain::{
            task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName,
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

    #[error("{0}")]
    TaskRepository(TaskRepositoryError),
}

pub struct CreateTask<R> {
    repository: R,
}

impl<R: TaskRepository> CreateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, command: CreateTaskCommand) -> Result<Task, CreateTaskError> {
        let task = Task {
            id: TaskId::new(),
            list_id: command.list_id,
            name: command.name,
            description: command.description,
        };

        match self.repository.save(&task).await? {
            SaveTaskOutcome::Created => Ok(task),
            SaveTaskOutcome::ListNotFound => Err(CreateTaskError::ListNotFound),
        }
    }
}

impl From<TaskRepositoryError> for CreateTaskError {
    fn from(error: TaskRepositoryError) -> Self {
        Self::TaskRepository(error)
    }
}
`}</Code>
              <p><code>CreateTaskCommand</code> leva o ID da lista e os dados já validados. O caso de uso gera o ID da tarefa e interpreta <code>SaveTaskOutcome</code> para devolver a entidade criada ou o erro de lista inexistente. Uma falha técnica mantém sua própria categoria.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/list_tasks.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/list_tasks.rs" checkpoint>{`use crate::{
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

    #[error("{0}")]
    TaskRepository(TaskRepositoryError),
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
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Page<Task>, ListTasksError> {
        let items = self
            .repository
            .find_by_list(list_id, pagination)
            .await?
            .ok_or(ListTasksError::ListNotFound)?;
        Ok(Page::from_fetched(items, pagination))
    }
}

impl From<TaskRepositoryError> for ListTasksError {
    fn from(error: TaskRepositoryError) -> Self {
        Self::TaskRepository(error)
    }
}
`}</Code>
              <p>O caso de uso pede ao repositório as tarefas da lista indicada. <code>None</code> vira o erro de lista inexistente e uma coleção, mesmo vazia, passa por <code>Page::from_fetched</code> para montar a página.</p>
            </Subchapter>
            <Glossary terms={["modules", "generics", "trait", "result", "option", "enum_match", "async", "question_mark", "pagination"]} />
          </Chapter>
          <Chapter {...chapters.implementTaskWrites}>
            <p>Com a criação e a listagem prontas, implemente as operações que alteram ou removem tarefas.</p>
            <Subchapter title={<code>src/features/task/app/usecases/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/update_task.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, TaskRepositoryError},
    domain::{task::Task, task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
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
        id: TaskId,
        command: UpdateTaskCommand,
    ) -> Result<Option<Task>, TaskRepositoryError> {
        self.repository
            .update(id, &command.name, command.description.as_ref())
            .await
    }
}
`}</Code>
              <p>O comando leva o nome e a descrição já validados. O caso de uso passa esses campos e o ID da tarefa ao repositório, que devolve a tarefa atualizada ou <code>None</code> se o ID não existir.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/delete_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/delete_task.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository, TaskRepositoryError},
    domain::task_id::TaskId,
};

pub struct DeleteTask<R> {
    repository: R,
}

impl<R: TaskRepository> DeleteTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: TaskId) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
        self.repository.delete(id).await
    }
}
`}</Code>
              <p>O caso de uso passa o ID ao repositório e deixa o chamador distinguir <code>Deleted</code>, <code>NotFound</code> e uma falha técnica.</p>
            </Subchapter>
            <Glossary terms={["async", "trait", "enum_match", "result", "question_mark", "option"]} />
          </Chapter>
          <Chapter {...chapters.chapter3}>
            <p>Com os casos de uso implementados, prepare a estrutura dos testes e o repositório em memória antes dos cenários. Ele também permite simular lista ausente e falha técnica.</p>
            <Subchapter title="Crie a pasta">
              <p>Na raiz de <code>lists-and-tasks</code>, execute o comando abaixo.</p>
              <Code language="bash">{`mkdir -p src/features/task/app/usecases/tests
`}</Code>
              <p><code>mkdir -p</code> prepara <code>src/features/task/app/usecases/tests</code> e cria as pastas pais que estiverem faltando.</p>
            </Subchapter>
            <p>Atualize <code>usecases/mod.rs</code> para incluir os testes e declare os arquivos da suíte em <code>tests/mod.rs</code>.</p>
            <Subchapter title={<code>src/features/task/app/usecases/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/mod.rs" checkpoint>{`pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod update_task;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Esta versão conserva as quatro operações e inclui <code>tests</code> sob <code>#[cfg(test)]</code> para o código de teste ficar fora da compilação normal da API.</p>
            </Subchapter>
            <Subchapter title={<code>src/features/task/app/usecases/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/mod.rs" checkpoint>{`mod create_task;
mod delete_task;
mod list_tasks;
mod support;
mod update_task;
`}</Code>
              <p>O módulo registra os testes das quatro operações. <code>support</code> concentra o repositório em memória e os dados de apoio da suíte.</p>
            </Subchapter>
            <Glossary terms={["modules", "cfg_test", "tests"]} />
          </Chapter>
          <Chapter {...chapters.buildTaskDouble}>
            <p>Com os módulos de teste declarados, escreva o repositório em memória e as funções auxiliares que vão montar os comandos e as tarefas.</p>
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
    async fn save(&self, task: &Task) -> Result<SaveTaskOutcome, TaskRepositoryError> {
        if self.unavailable {
            return Err(TaskRepositoryError::Persistence);
        }
        if task.list_id != self.list_id {
            return Ok(SaveTaskOutcome::ListNotFound);
        }
        self.tasks.lock().unwrap().push(task.clone());
        Ok(SaveTaskOutcome::Created)
    }

    async fn find_by_list(
        &self,
        list_id: ListId,
        pagination: Pagination,
    ) -> Result<Option<Vec<Task>>, TaskRepositoryError> {
        if self.unavailable {
            return Err(TaskRepositoryError::Persistence);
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
        id: TaskId,
        name: &TaskName,
        description: Option<&TaskDescription>,
    ) -> Result<Option<Task>, TaskRepositoryError> {
        if self.unavailable {
            return Err(TaskRepositoryError::Persistence);
        }
        let mut tasks = self.tasks.lock().unwrap();
        let Some(task) = tasks.iter_mut().find(|task| task.id == id) else {
            return Ok(None);
        };
        task.name = name.clone();
        task.description = description.cloned();
        Ok(Some(task.clone()))
    }

    async fn delete(&self, id: TaskId) -> Result<DeleteTaskOutcome, TaskRepositoryError> {
        if self.unavailable {
            return Err(TaskRepositoryError::Persistence);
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
`}</Code>
              <p>Este arquivo prepara dados e funções de apoio para que os cenários de teste possam se concentrar no resultado da operação.</p>
              <p>Quando o teste clona o repositório, o <code>Arc</code> compartilha o mesmo vetor com o caso de uso. O <code>Mutex</code> dá acesso exclusivo ao vetor enquanto ele está travado. Se <code>lock()</code> falhar, <code>unwrap()</code> interrompe o teste, porque ele já não pode confiar no repositório de apoio.</p>
            </Subchapter>
            <Glossary terms={["test_double", "arc", "mutex", "unwrap", "clone", "vec", "ownership", "closures", "option", "pagination"]} />
          </Chapter>
          <Chapter {...chapters.chapter4}>
            <p>Com o apoio pronto, confira o resultado da criação e a ausência da lista pai.</p>
            <Subchapter title={<code>src/features/task/app/usecases/tests/create_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/create_task.rs" checkpoint>{`use crate::features::{
    list::domain::list_id::ListId,
    task::app::{
        interfaces::task_repository::TaskRepositoryError,
        usecases::{
            create_task::{CreateTask, CreateTaskError},
            tests::support::{InMemoryTaskRepository, command},
        },
    },
};

#[tokio::test]
async fn creates_and_saves_task_with_description() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let created = CreateTask::new(repository.clone())
        .execute(command(list_id, "Estudar"))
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
        .execute(input)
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
        .execute(command(ListId::new(), "Estudar"))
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
        .execute(command(list_id, "Estudar"))
        .await;
    assert!(matches!(
        result,
        Err(CreateTaskError::TaskRepository(
            TaskRepositoryError::Persistence
        ))
    ));
    assert!(repository.tasks.lock().unwrap().is_empty());
}
`}</Code>
              <p>A suíte verifica criação com e sem descrição, além de distinguir lista ausente de falha no repositório. O cenário de lista ausente confere que nenhuma tarefa foi salva.</p>
            </Subchapter>
            <Glossary terms={["tests", "tokio", "test_double", "option", "result", "enum_match", "pagination"]} />
          </Chapter>
          <Chapter {...chapters.testTaskList}>
            <p>Depois da criação, teste as páginas, os erros e o resultado para uma lista inexistente.</p>
            <Subchapter title={<code>src/features/task/app/usecases/tests/list_tasks.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/list_tasks.rs" checkpoint>{`use crate::{
    features::{
        list::domain::list_id::ListId,
        task::app::{
            interfaces::task_repository::{TaskRepository, TaskRepositoryError},
            usecases::{
                list_tasks::{ListTasks, ListTasksError},
                tests::support::{InMemoryTaskRepository, task},
            },
        },
    },
    shared::pagination::Pagination,
};

#[tokio::test]
async fn existing_list_without_tasks_returns_empty_page() {
    let list_id = ListId::new();
    let page = ListTasks::new(InMemoryTaskRepository::new(list_id))
        .execute(list_id, Pagination::default())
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
        repository.save(&task).await.unwrap();
        ids.push(task.id);
    }
    let page = ListTasks::new(repository)
        .execute(list_id, Pagination::new(1, 1).unwrap())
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
        .execute(ListId::new(), Pagination::default())
        .await;
    assert!(matches!(result, Err(ListTasksError::ListNotFound)));
}

#[tokio::test]
async fn persistence_failure_is_not_reported_as_missing_list() {
    let list_id = ListId::new();
    let mut repository = InMemoryTaskRepository::new(list_id);
    repository.unavailable = true;
    let result = ListTasks::new(repository)
        .execute(list_id, Pagination::default())
        .await;
    assert!(matches!(
        result,
        Err(ListTasksError::TaskRepository(
            TaskRepositoryError::Persistence
        ))
    ));
}
`}</Code>
              <p>Os testes verificam que uma lista vazia produz uma página vazia, que o deslocamento e <code>has_more</code> funcionam e que lista ausente e falha de persistência produzem erros diferentes.</p>
            </Subchapter>
            <Glossary terms={["tests", "tokio", "test_double", "option", "result", "enum_match", "pagination"]} />
          </Chapter>
          <Chapter {...chapters.chapter5}>
            <p>Com os cenários de leitura prontos, confira a substituição dos campos e o resultado de uma busca sem tarefa.</p>
            <Subchapter title={<code>src/features/task/app/usecases/tests/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/update_task.rs" checkpoint>{`use crate::features::{
    list::domain::list_id::ListId,
    task::{
        app::{
            interfaces::task_repository::{TaskRepository, TaskRepositoryError},
            usecases::{
                tests::support::{InMemoryTaskRepository, task},
                update_task::{UpdateTask, UpdateTaskCommand},
            },
        },
        domain::{task_description::TaskDescription, task_id::TaskId, task_name::TaskName},
    },
};

#[tokio::test]
async fn updates_only_requested_task_and_preserves_identity() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let original = task(list_id, "Estudar");
    let other = task(list_id, "Outra");
    repository.save(&original).await.unwrap();
    repository.save(&other).await.unwrap();
    let updated = UpdateTask::new(repository.clone())
        .execute(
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
    repository.save(&original).await.unwrap();
    let updated = UpdateTask::new(repository.clone())
        .execute(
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
    repository.save(&original).await.unwrap();
    repository.unavailable = true;
    let result = UpdateTask::new(repository.clone())
        .execute(
            original.id,
            UpdateTaskCommand {
                name: TaskName::try_from("Novo".to_string()).unwrap(),
                description: None,
            },
        )
        .await;
    assert!(matches!(result, Err(TaskRepositoryError::Persistence)));
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 1);
    assert_eq!(stored[0].name, original.name);
    assert_eq!(stored[0].description, original.description);
}
`}</Code>
              <p>Os testes conferem que o novo conteúdo preserva o ID e o vínculo com a lista, que a descrição pode ser removida e que ausências e falhas não alteram a coleção.</p>
            </Subchapter>
            <Glossary terms={["tests", "tokio", "test_double", "option", "result", "enum_match", "pagination"]} />
          </Chapter>
          <Chapter {...chapters.testTaskDelete}>
            <p>Depois, confira a exclusão seletiva e a propagação dos erros do repositório.</p>
            <Subchapter title={<code>src/features/task/app/usecases/tests/delete_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/delete_task.rs" checkpoint>{`use crate::features::{
    list::domain::list_id::ListId,
    task::{
        app::{
            interfaces::task_repository::{DeleteTaskOutcome, TaskRepository, TaskRepositoryError},
            usecases::{
                delete_task::DeleteTask,
                tests::support::{InMemoryTaskRepository, task},
            },
        },
        domain::task_id::TaskId,
    },
};

#[tokio::test]
async fn deletes_only_requested_task_and_repeating_returns_not_found() {
    let list_id = ListId::new();
    let repository = InMemoryTaskRepository::new(list_id);
    let first = task(list_id, "Primeira");
    let other = task(list_id, "Outra");
    repository.save(&first).await.unwrap();
    repository.save(&other).await.unwrap();
    let usecase = DeleteTask::new(repository.clone());
    assert_eq!(
        usecase.execute(first.id).await.unwrap(),
        DeleteTaskOutcome::Deleted
    );
    assert_eq!(
        usecase.execute(first.id).await.unwrap(),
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
    repository.save(&other).await.unwrap();
    assert_eq!(
        DeleteTask::new(repository.clone())
            .execute(TaskId::new())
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
    repository.save(&original).await.unwrap();
    repository.unavailable = true;
    let result = DeleteTask::new(repository.clone())
        .execute(original.id)
        .await;
    assert!(matches!(result, Err(TaskRepositoryError::Persistence)));
    assert_eq!(repository.tasks.lock().unwrap()[0].id, original.id);
}
`}</Code>
              <p>Os testes verificam a remoção seletiva, o <code>NotFound</code> ao repetir a exclusão ou usar um ID ausente e a preservação das tarefas quando o repositório falha.</p>
            </Subchapter>
            <Glossary terms={["tests", "tokio", "test_double", "option", "result", "enum_match", "pagination"]} />
          </Chapter>
          <Chapter {...chapters.chapter6}>
            <p>Com os arquivos desta aula no lugar, execute os comandos abaixo.</p>
            <p>Na pasta lists-and-tasks, confira a formatação dos arquivos e execute os testes desta versão.</p>
            <Code language="bash">{`cargo fmt --check
`}</Code>
            <p><code>--check</code> pede ao Rustfmt que aponte diferenças de formatação sem alterar os arquivos.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resultado esperado é 48 testes aprovados. Se aparecer um aviso de código ainda sem uso, confira a contagem de testes antes de avançar.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.chapter7}>
            <p>Confira os caminhos usados nesta aula. Mantenha os arquivos das etapas anteriores.</p>
            <Code language="text">{`lists-and-tasks/
└── src/
    └── features/
        └── task/
            ├── app/
            │   ├── interfaces/
            │   │   ├── mod.rs
            │   │   └── task_repository.rs
            │   ├── mod.rs
            │   └── usecases/
            │       ├── create_task.rs
            │       ├── delete_task.rs
            │       ├── list_tasks.rs
            │       ├── mod.rs
            │       ├── tests/
            │       │   ├── create_task.rs
            │       │   ├── delete_task.rs
            │       │   ├── list_tasks.rs
            │       │   ├── mod.rs
            │       │   ├── support.rs
            │       │   └── update_task.rs
            │       └── update_task.rs
            └── mod.rs
`}</Code>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.chapter8}>
            <p>Antes de passar ao SQLite, retome os resultados dos casos de uso e a finalidade dos dublês de teste.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
