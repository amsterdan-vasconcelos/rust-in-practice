import { Glossary } from "../../../components/glossary/Glossary"
import { Code } from "../../../components/lesson/Code"
import { Chapter, Lesson, LessonBody, LessonDescription, LessonTitle, Subchapter, objectivesSection } from "../../../components/lesson/Lesson"
import { LessonLayout } from "../../../components/lesson/LessonLayout"
import { LessonPagination } from "../../../components/lesson/LessonPagination"
import { LessonReview } from "../../../components/lesson/LessonReview"
import { usePageMetadata } from "../../../usePageMetadata"
import { breadcrumbs, getLessonPage, lessonGroups } from "./course"
import { reviews } from "./reviews"

const objectives = [
  "Pedir ao repositório a exclusão pelo ID",
  "Distinguir exclusão, ausência e falha técnica",
  "Devolver o status correto e verificar que a resposta de sucesso vem vazia",
]

const chapters = {
  atualizeOContrato: { id: "1-escreva-a-operacao-na-aplicacao", title: "1. Atualize o contrato do repositório" },
  implementeOCasoDeUso: { id: "implemente-o-caso-de-uso", title: "2. Implemente o caso de uso de exclusão" },
  prepareORepositorioEmMemoria: { id: "4-acrescente-e-rode-os-testes", title: "3. Prepare o repositório em memória" },
  testeOCasoDeUso: { id: "teste-o-caso-de-uso", title: "4. Teste o caso de uso de exclusão" },
  escrevaAOperacaoNoTurso: { id: "2-implemente-a-operacao-no-banco", title: "5. Escreva a exclusão no Turso" },
  ligueAOperacaoAoRepositorio: { id: "ligue-a-operacao-ao-repositorio", title: "6. Ligue a exclusão ao repositório" },
  testeAOperacaoNoTurso: { id: "teste-a-operacao-no-turso", title: "7. Teste a exclusão no Turso" },
  prepareOsServicos: { id: "3-conecte-o-servico-e-exponha-a-rota", title: "8. Adicione a exclusão aos serviços" },
  escrevaOHandlerERegistreARota: { id: "escreva-o-handler-e-registre-a-rota", title: "9. Escreva o handler de exclusão e registre a rota" },
  testeARotaHttp: { id: "teste-a-rota-http", title: "10. Teste a rota de exclusão" },
  rodeASuite: { id: "rode-a-suite-de-testes", title: "11. Rode a suíte de testes" },
  confiraSuaArvoreDeArquivos: { id: "5-confira-sua-arvore-de-arquivos", title: "12. Confira sua árvore de arquivos" },
  experimenteComXh: { id: "experimente-com-xh", title: "13. Experimente a rota com xh" },
  review: { id: "confira-sua-compreensao", title: "14. Confira sua compreensão" },
}

export default function DeleteLesson() {
  const { lesson, total, pagination } = getLessonPage("09-delete")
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
          <p>A última operação do CRUD é apagar uma tarefa pelo ID. O cliente vai usar <code>DELETE /tasks/&#123;id&#125;</code>.</p>
          <p>Todos os caminhos e comandos abaixo partem de <code>tasks-api</code>. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.</p>
          <Chapter {...chapters.atualizeOContrato}>
            <p>Antes de escrever o caso de uso, defina no contrato como o repositório distingue uma tarefa removida de um ID ausente.</p>
            <Subchapter id="src-features-task-app-interfaces-task-repository-rs" title={<code>src/features/task/app/interfaces/task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/app/interfaces/task_repository.rs" checkpoint>{`use crate::features::task::domain::task::Task;

#[derive(Debug, PartialEq, Eq)]
pub enum UpdateTaskOutcome {
    Updated,
    NotFound,
}

#[derive(Debug, PartialEq, Eq)]
pub enum DeleteTaskOutcome {
    Deleted,
    NotFound,
}

pub trait TaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String>;

    async fn find_all(&self) -> Result<Vec<Task>, String>;

    async fn update(&self, task: &Task) -> Result<UpdateTaskOutcome, String>;

    async fn delete(&self, id: &str) -> Result<DeleteTaskOutcome, String>;
}
`}</Code>
              <p><code>delete</code> recebe o ID emprestado. <code>Deleted</code> confirma a exclusão e <code>NotFound</code> informa que o registro estava ausente. Uma falha técnica continua representada por <code>Err</code>.</p>
            </Subchapter>
            <Glossary terms={["trait", "enum_match", "async", "result", "as_ref"]} />
          </Chapter>
          <Chapter {...chapters.implementeOCasoDeUso}>
            <p>Com o contrato de <code>delete</code> definido, declare <code>delete_task</code> e implemente o caso de uso que encaminha o ID ao repositório.</p>
            <Subchapter id="src-features-task-app-usecases-mod-rs" title={<code>src/features/task/app/usecases/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/mod.rs" checkpoint>{`pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod update_task;

#[cfg(test)]
mod test_repository;
`}</Code>
              <p>Acrescente <code>delete_task</code> aos casos de uso. A declaração que carrega o repositório em memória continua disponível para os testes.</p>
            </Subchapter>
            <Subchapter id="implemente-delete-task-rs" title={<code>src/features/task/app/usecases/delete_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/delete_task.rs">{`use crate::features::task::app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository};

pub struct DeleteTask<R> {
    repository: R,
}

impl<R: TaskRepository> DeleteTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: String) -> Result<DeleteTaskOutcome, String> {
        self.repository.delete(&id).await
    }
}
`}</Code>
              <p><code>DeleteTask::execute</code> recebe o ID e passa uma referência ao repositório. Ele devolve o resultado da operação para que o handler decida qual resposta HTTP enviar.</p>
            </Subchapter>
            <Glossary terms={["modules", "generics", "as_ref", "result", "async"]} />
          </Chapter>
          <Chapter {...chapters.prepareORepositorioEmMemoria}>
            <p>Antes de testar o caso de uso, ensine o repositório em memória a remover somente a tarefa com o ID solicitado.</p>
            <Subchapter id="src-features-task-app-usecases-test-repository-rs" title={<code>src/features/task/app/usecases/test_repository.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/test_repository.rs" checkpoint>{`use std::sync::Mutex;

use crate::features::task::{
    app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
};

#[derive(Default)]
pub struct InMemoryTaskRepository {
    pub tasks: Mutex<Vec<Task>>,
    pub fail_on_save: bool,
    pub fail_on_find: bool,
    pub fail_on_update: bool,
    pub fail_on_delete: bool,
}

impl TaskRepository for InMemoryTaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String> {
        if self.fail_on_save {
            return Err("falha simulada ao salvar a tarefa".to_string());
        }

        let mut tasks = self.tasks.lock().unwrap();

        tasks.push(task.clone());

        Ok(())
    }

    async fn find_all(&self) -> Result<Vec<Task>, String> {
        if self.fail_on_find {
            return Err("falha simulada ao listar tarefas".to_string());
        }

        let mut tasks = self.tasks.lock().unwrap().clone();

        tasks.sort_by_key(|task| (task.name.clone(), task.id.clone()));

        Ok(tasks)
    }

    async fn update(&self, task: &Task) -> Result<UpdateTaskOutcome, String> {
        if self.fail_on_update {
            return Err("falha simulada ao atualizar a tarefa".to_string());
        }

        let mut tasks = self.tasks.lock().unwrap();

        for index in 0..tasks.len() {
            if tasks[index].id == task.id {
                tasks[index] = task.clone();

                return Ok(UpdateTaskOutcome::Updated);
            }
        }

        Ok(UpdateTaskOutcome::NotFound)
    }

    async fn delete(&self, id: &str) -> Result<DeleteTaskOutcome, String> {
        if self.fail_on_delete {
            return Err("falha simulada ao excluir a tarefa".to_string());
        }

        let mut tasks = self.tasks.lock().unwrap();
        let before = tasks.len();

        tasks.retain(|task| task.id != id);

        Ok(if tasks.len() < before {
            DeleteTaskOutcome::Deleted
        } else {
            DeleteTaskOutcome::NotFound
        })
    }
}
`}</Code>
              <p><code>retain</code> mantém no vetor as tarefas cujo ID é diferente do solicitado. Comparar o tamanho antes e depois indica se alguma foi apagada.</p>
            </Subchapter>
            <Glossary terms={["test_double", "mutex", "unwrap", "vec", "closures", "enum_match"]} />
          </Chapter>
          <Chapter {...chapters.testeOCasoDeUso}>
            <p>Com o repositório em memória atualizado, confira o que a aplicação devolve ao excluir uma tarefa, ao receber um ID ausente e quando a gravação falha.</p>
            <Subchapter id="src-features-task-app-usecases-delete-task-rs" title={<code>src/features/task/app/usecases/delete_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/delete_task.rs" checkpoint>{`use crate::features::task::app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository};

pub struct DeleteTask<R> {
    repository: R,
}

impl<R: TaskRepository> DeleteTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self, id: String) -> Result<DeleteTaskOutcome, String> {
        self.repository.delete(&id).await
    }
}

#[cfg(test)]
mod tests {
    use crate::features::task::{
        app::usecases::test_repository::InMemoryTaskRepository, domain::task::Task,
    };

    use crate::features::task::app::usecases::delete_task::*;

    async fn prepared_usecase() -> DeleteTask<InMemoryTaskRepository> {
        let repository = InMemoryTaskRepository::default();

        for id in ["1", "2"] {
            let task = Task::new(id.to_string(), "Estudar".to_string(), None).unwrap();

            repository.save(&task).await.unwrap();
        }

        DeleteTask::new(repository)
    }

    #[tokio::test]
    async fn deletes_only_requested_task() {
        let usecase = prepared_usecase().await;

        assert_eq!(
            usecase.execute("1".to_string()).await.unwrap(),
            DeleteTaskOutcome::Deleted
        );

        let tasks = usecase.repository.find_all().await.unwrap();

        assert_eq!(tasks.len(), 1);
        assert_eq!(tasks[0].id, "2");

        assert_eq!(
            usecase.execute("1".to_string()).await.unwrap(),
            DeleteTaskOutcome::NotFound
        );
    }

    #[tokio::test]
    async fn missing_task_returns_not_found_without_changing_others() {
        let usecase = prepared_usecase().await;

        assert_eq!(
            usecase.execute("missing".to_string()).await.unwrap(),
            DeleteTaskOutcome::NotFound
        );

        assert_eq!(usecase.repository.find_all().await.unwrap().len(), 2);
    }

    #[tokio::test]
    async fn returns_repository_failure() {
        let repository = InMemoryTaskRepository {
            fail_on_delete: true,
            ..Default::default()
        };

        let result = DeleteTask::new(repository).execute("1".to_string()).await;

        assert_eq!(result.unwrap_err(), "falha simulada ao excluir a tarefa");
    }
}
`}</Code>
              <p><strong>Aplicação · 3 testes novos.</strong> Os cenários conferem a exclusão, o resultado para um ID ausente e a propagação da falha do repositório.</p>
            </Subchapter>
            <Subchapter id="delete-provisorio" title="Mantenha o adaptador compilável">
              <p>O Cargo compila a crate inteira, mesmo quando filtramos os testes. Como o contrato passou a exigir <code>delete</code>, use esta versão provisória do adaptador até implementar a operação no Turso. Os testes do caso de uso chamam o repositório em memória.</p>
              <Code language="rust" path="src/features/task/infra/repositories/turso/turso_task_repository.rs">{`use crate::features::task::{
    app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
    infra::repositories::turso::{
        find_tasks::find_tasks, save_task::save_task, update_task::update_task,
    },
};

use toasty::Db;

#[derive(Clone)]
pub struct TursoTaskRepository {
    database: Db,
}

impl TursoTaskRepository {
    pub fn new(database: Db) -> Self {
        Self { database }
    }
}

impl TaskRepository for TursoTaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String> {
        save_task(&self.database, task).await
    }

    async fn find_all(&self) -> Result<Vec<Task>, String> {
        find_tasks(&self.database).await
    }

    async fn update(&self, task: &Task) -> Result<UpdateTaskOutcome, String> {
        update_task(&self.database, task).await
    }

    async fn delete(&self, _id: &str) -> Result<DeleteTaskOutcome, String> {
        Err("exclusão de tarefas ainda não implementada".to_string())
    }
}
`}</Code>
            </Subchapter>
            <p>Na raiz de <code>tasks-api</code>, rode os testes do caso de uso.</p>
            <Code language="bash">{`cargo test features::task::app::usecases::delete_task::tests
`}</Code>
            <p>O resumo deve mostrar <strong>3 testes aprovados</strong>.</p>
            <Glossary terms={["tokio", "tests", "unwrap", "test_double", "enum_match", "trait"]} />
          </Chapter>
          <Chapter {...chapters.escrevaAOperacaoNoTurso}>
            <p>Com o caso de uso testado em memória, implemente a exclusão no Turso e use o número de linhas afetadas para saber se a tarefa existia.</p>
            <Subchapter id="src-features-task-infra-turso-mod-rs" title={<code>src/features/task/infra/repositories/turso/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/mod.rs" checkpoint>{`mod delete_task;
mod find_tasks;
mod save_task;
mod task_row;
mod update_task;

pub mod turso_task_repository;

#[cfg(test)]
mod tests;
`}</Code>
              <p><code>mod delete_task;</code> declara o novo arquivo da operação. A declaração da suíte Turso permanece no mesmo módulo.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-delete-task-rs" title={<code>src/features/task/infra/repositories/turso/delete_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/delete_task.rs" checkpoint>{`use toasty::Db;

use crate::features::task::app::interfaces::task_repository::DeleteTaskOutcome;

pub async fn delete_task(database: &Db, id: &str) -> Result<DeleteTaskOutcome, String> {
    let mut database = database.clone();
    let affected = toasty::sql::statement("DELETE FROM tasks WHERE id = ?1")
        .bind(id)
        .exec(&mut database)
        .await
        .map_err(|_| "não foi possível excluir a tarefa".to_string())?;

    Ok(if affected > 0 {
        DeleteTaskOutcome::Deleted
    } else {
        DeleteTaskOutcome::NotFound
    })
}
`}</Code>
              <p>A função usa <code>pub</code> para que o repositório possa chamá-la. A declaração <code>mod delete_task;</code> mantém o módulo privado.</p>
              <p>O <code>bind(id)</code> preenche o parâmetro de <code>WHERE id = ?1</code>. O número de linhas afetadas indica se a tarefa existia. Zero linhas vira <code>NotFound</code>.</p>
            </Subchapter>
            <Glossary terms={["toasty", "sql_parameters", "enum_match", "map_err", "question_mark", "async", "clone"]} />
          </Chapter>
          <Chapter {...chapters.ligueAOperacaoAoRepositorio}>
            <p>A função SQL já informa se uma linha foi removida. Ligue-a ao método <code>delete</code> do repositório para expor esse resultado ao caso de uso. Substitua a versão provisória do adaptador pelo arquivo completo abaixo.</p>
            <Subchapter id="src-features-task-infra-turso-turso-task-repository-rs" title={<code>src/features/task/infra/repositories/turso/turso_task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/turso_task_repository.rs" checkpoint>{`use toasty::Db;

use crate::features::task::{
    app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
    infra::repositories::turso::{
        delete_task::delete_task, find_tasks::find_tasks, save_task::save_task,
        update_task::update_task,
    },
};

#[derive(Clone)]
pub struct TursoTaskRepository {
    database: Db,
}

impl TursoTaskRepository {
    pub fn new(database: Db) -> Self {
        Self { database }
    }
}

impl TaskRepository for TursoTaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String> {
        save_task(&self.database, task).await
    }

    async fn find_all(&self) -> Result<Vec<Task>, String> {
        find_tasks(&self.database).await
    }

    async fn update(&self, task: &Task) -> Result<UpdateTaskOutcome, String> {
        update_task(&self.database, task).await
    }

    async fn delete(&self, id: &str) -> Result<DeleteTaskOutcome, String> {
        delete_task(&self.database, id).await
    }
}
`}</Code>
              <p>Acrescente <code>delete</code> à implementação da trait do repositório. O método delega a exclusão para a função SQL.</p>
            </Subchapter>
            <Glossary terms={["trait", "enum_match", "toasty", "async", "result"]} />
          </Chapter>
          <Chapter {...chapters.testeAOperacaoNoTurso}>
            <p>Antes de expor a exclusão por HTTP, teste a operação pelo próprio repositório. Os testes chamam <code>delete()</code> com um banco Turso em memória.</p>
            <Subchapter id="src-features-task-infra-turso-tests-mod-rs" title={<code>src/features/task/infra/repositories/turso/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/mod.rs" checkpoint>{`mod deletes;
mod queries;
mod saves;
mod support;
mod updates;
`}</Code>
              <p>Acrescente o arquivo da operação à suíte do adaptador.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-tests-deletes-rs" title={<code>src/features/task/infra/repositories/turso/tests/deletes.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/deletes.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::{DeleteTaskOutcome, TaskRepository},
    domain::task::Task,
    infra::repositories::turso::{
        tests::support::test_database, turso_task_repository::TursoTaskRepository,
    },
};

#[tokio::test]
async fn deletes_only_requested_task() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    for id in ["1", "2"] {
        let task = Task::new(id.to_string(), "Estudar".to_string(), None).unwrap();

        repository.save(&task).await.unwrap();
    }

    assert_eq!(
        repository.delete("1").await.unwrap(),
        DeleteTaskOutcome::Deleted
    );

    let tasks = repository.find_all().await.unwrap();

    assert_eq!(tasks.len(), 1);
    assert_eq!(tasks[0].id, "2");

    assert_eq!(
        repository.delete("1").await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
}

#[tokio::test]
async fn missing_task_returns_not_found() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    assert_eq!(
        repository.delete("missing").await.unwrap(),
        DeleteTaskOutcome::NotFound
    );
    assert!(repository.find_all().await.unwrap().is_empty());
}

#[tokio::test]
async fn returns_delete_failure() {
    let mut database = test_database().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database)
        .await
        .unwrap();

    let repository = TursoTaskRepository::new(database);

    assert_eq!(
        repository.delete("1").await.unwrap_err(),
        "não foi possível excluir a tarefa"
    );
}
`}</Code>
              <p><strong>Turso · 3 testes novos.</strong> A suíte confere que só o registro escolhido é apagado, que um ID ausente é tratado como <code>NotFound</code> e que falhas são propagadas.</p>
            </Subchapter>
            <p>Na raiz de <code>tasks-api</code>, execute os testes do repositório para a exclusão.</p>
            <Code language="bash">{`cargo test features::task::infra::repositories::turso::tests::deletes
`}</Code>
            <p>O resumo deve mostrar <strong>3 testes aprovados</strong>.</p>
            <Glossary terms={["memory_db", "tokio", "tests", "unwrap", "enum_match"]} />
          </Chapter>
          <Chapter {...chapters.prepareOsServicos}>
            <p id="complete-a-montagem-dos-servicos" class="scroll-mt-4">Com a exclusão verificada no Turso, substitua <code>services.rs</code> pelo arquivo completo abaixo. Ele adiciona <code>DeleteTask</code> a <code>TaskServices</code> e preserva o teste da aula de criação.</p>
            <Subchapter id="prepare-os-servicos" title={<code id="src-features-task-infra-services-rs" class="scroll-mt-4">src/features/task/infra/services.rs</code>}>
              <Code language="rust" path="src/features/task/infra/services.rs" checkpoint>{`use toasty::Db;

use crate::features::task::{
    app::usecases::{
        create_task::CreateTask, delete_task::DeleteTask, list_tasks::ListTasks,
        update_task::UpdateTask,
    },
    infra::repositories::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
    pub list: ListTasks<TursoTaskRepository>,
    pub update: UpdateTask<TursoTaskRepository>,
    pub delete: DeleteTask<TursoTaskRepository>,
}

impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);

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
              <p><code>TaskServices</code> passa a montar também <code>DeleteTask</code>. Os quatro casos de uso recebem repositórios com acesso ao mesmo banco.</p>
            </Subchapter>
            <Glossary terms={["generics", "clone", "ownership", "toasty"]} />
          </Chapter>
          <Chapter {...chapters.escrevaOHandlerERegistreARota}>
            <p>Com o serviço disponível, passe para a camada HTTP. Declare o módulo e escreva o handler para <code>DELETE /tasks/&#123;id&#125;</code> e registre a rota, que responde sem corpo quando a remoção dá certo.</p>
            <Subchapter id="src-features-task-infra-http-mod-rs" title={<code>src/features/task/infra/http/axum/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/mod.rs" checkpoint>{`pub mod create_task;
pub mod delete_task;
pub mod list_tasks;
pub mod routes;
pub mod task_response;
pub mod update_task;
`}</Code>
              <p>Declare <code>delete_task</code> antes de escrever o novo handler.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-http-delete-task-rs" title={<code>src/features/task/infra/http/axum/delete_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/delete_task.rs" checkpoint>{`use std::sync::Arc;

use axum::{
    extract::{Path, State},
    http::StatusCode,
};

use crate::features::task::{
    app::interfaces::task_repository::DeleteTaskOutcome, infra::services::TaskServices,
};

pub async fn delete_task(
    State(services): State<Arc<TaskServices>>,
    Path(id): Path<String>,
) -> Result<StatusCode, (StatusCode, String)> {
    let outcome = services.delete.execute(id).await.map_err(|_| {
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            "não foi possível excluir a tarefa".to_string(),
        )
    })?;

    match outcome {
        DeleteTaskOutcome::Deleted => Ok(StatusCode::NO_CONTENT),
        DeleteTaskOutcome::NotFound => {
            Err((StatusCode::NOT_FOUND, "tarefa não encontrada".to_string()))
        }
    }
}
`}</Code>
              <p><code>Path&lt;String&gt;</code> extrai o ID. O <code>match</code> responde <strong>204</strong> com corpo vazio quando a tarefa é excluída, <strong>404</strong> quando o ID estava ausente ou <strong>500</strong> se o repositório devolveu erro.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-http-routes-rs" title={<code>src/features/task/infra/http/axum/routes.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/routes.rs" checkpoint>{`use std::sync::Arc;

use axum::{
    Router,
    routing::{post, put},
};

use crate::features::task::infra::{
    http::axum::{
        create_task::create_task, delete_task::delete_task, list_tasks::list_tasks,
        update_task::update_task,
    },
    services::TaskServices,
};

pub fn router() -> Router<Arc<TaskServices>> {
    Router::new()
        .route("/tasks", post(create_task).get(list_tasks))
        .route("/tasks/{id}", put(update_task).delete(delete_task))
}
`}</Code>
              <p><code>.delete(delete_task)</code> acrescenta o DELETE ao caminho que já atende PUT. O método da requisição define qual handler vai executar.</p>
            </Subchapter>
            <Glossary terms={["router", "extractors", "state", "into_response", "enum_match", "http"]} />
          </Chapter>
          <Chapter {...chapters.testeARotaHttp}>
            <p>Envie requisições <code>DELETE</code> ao router e confira a resposta vazia, o retorno para uma tarefa ausente e a falha de persistência.</p>
            <Subchapter id="src-app-tests-mod-rs" title={<code>src/app/tests/mod.rs</code>}>
              <Code language="rust" path="src/app/tests/mod.rs" checkpoint>{`mod create_task;
mod delete_task;
mod list_tasks;
mod support;
mod update_task;
`}</Code>
              <p>Acrescente os cenários da nova rota aos testes do router.</p>
            </Subchapter>
            <Subchapter id="src-app-tests-delete-task-rs" title={<code>src/app/tests/delete_task.rs</code>}>
              <Code language="rust" path="src/app/tests/delete_task.rs" checkpoint>{`use axum::{Router, http::StatusCode, response::Response};

use crate::app::tests::support::{create_task, request, task_count, test_app, text_body};

async fn delete_task(app: &Router, id: &str) -> Response {
    request(
        app,
        "DELETE",
        &format!("/tasks/{id}"),
        "",
        "application/json",
    )
    .await
}

#[tokio::test]
async fn deletes_only_requested_task_and_returns_empty_body() {
    let (app, database) = test_app().await;
    let mut ids = Vec::new();

    for _ in 0..2 {
        let body = create_task(&app, "Estudar", None).await;

        ids.push(body["id"].as_str().unwrap().to_string());
    }

    let response = delete_task(&app, &ids[0]).await;

    assert_eq!(response.status(), StatusCode::NO_CONTENT);
    assert!(text_body(response).await.is_empty());

    assert_eq!(task_count(&database).await, 1);

    let rows = toasty::sql::query("SELECT id FROM tasks")
        .exec(&mut database.clone())
        .await
        .unwrap();

    let remaining_id = rows[0].as_record_unwrap()[0].as_str().unwrap();

    assert_eq!(remaining_id, ids[1]);

    let response = delete_task(&app, &ids[0]).await;

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(text_body(response).await, "tarefa não encontrada");
}

#[tokio::test]
async fn missing_task_returns_not_found() {
    let (app, database) = test_app().await;

    let response = delete_task(&app, &uuid::Uuid::new_v4().to_string()).await;

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(text_body(response).await, "tarefa não encontrada");

    assert_eq!(task_count(&database).await, 0);
}

#[tokio::test]
async fn persistence_failure_returns_internal_server_error() {
    let (app, database) = test_app().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database.clone())
        .await
        .unwrap();

    let response = delete_task(&app, "missing").await;

    assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);

    assert_eq!(
        text_body(response).await,
        "não foi possível excluir a tarefa"
    );
}
`}</Code>
              <p><strong>HTTP · 3 testes novos.</strong> Os cenários conferem status 204 com corpo vazio e exclusão seletiva, status 404 para ID ausente e status 500 quando o banco falha.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "http", "tokio", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.rodeASuite}>
            <p>Com os testes da exclusão incluídos, rode a suíte na raiz de <code>tasks-api</code> para verificar as quatro operações do CRUD.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resumo deve mostrar <strong>57 testes aprovados</strong>. Os quatro métodos do CRUD já estão cobertos pela suíte.</p>
            <Glossary terms={["cargo_commands", "tests"]} />
          </Chapter>
          <Chapter {...chapters.confiraSuaArvoreDeArquivos}>
            <p>Sua árvore de arquivos deve ficar assim.</p>
            <Code language="text">{`tasks-api/
├── Cargo.lock
├── Cargo.toml
├── src/
│   ├── app/
│   │   ├── mod.rs
│   │   ├── router.rs
│   │   └── tests/
│   │       ├── create_task.rs
│   │       ├── delete_task.rs
│   │       ├── list_tasks.rs
│   │       ├── mod.rs
│   │       ├── support.rs
│   │       └── update_task.rs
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
│   │       │       ├── delete_task.rs
│   │       │       ├── list_tasks.rs
│   │       │       ├── mod.rs
│   │       │       ├── test_repository.rs
│   │       │       └── update_task.rs
│   │       ├── domain/
│   │       │   ├── mod.rs
│   │       │   └── task.rs
│   │       ├── infra/
│   │       │   ├── http/
│   │       │   │   ├── mod.rs
│   │       │   │   └── axum/
│   │       │   │       ├── create_task.rs
│   │       │   │       ├── delete_task.rs
│   │       │   │       ├── list_tasks.rs
│   │       │   │       ├── mod.rs
│   │       │   │       ├── routes.rs
│   │       │   │       ├── task_response.rs
│   │       │   │       └── update_task.rs
│   │       │   ├── mod.rs
│   │       │   ├── services.rs
│   │       │   └── repositories/
│   │       │       ├── mod.rs
│   │       │       └── turso/
│   │       │           ├── delete_task.rs
│   │       │           ├── find_tasks.rs
│   │       │           ├── mod.rs
│   │       │           ├── save_task.rs
│   │       │           ├── task_row.rs
│   │       │           ├── tests/
│   │       │           │   ├── deletes.rs
│   │       │           │   ├── mod.rs
│   │       │           │   ├── queries.rs
│   │       │           │   ├── saves.rs
│   │       │           │   ├── support.rs
│   │       │           │   └── updates.rs
│   │       │           ├── turso_task_repository.rs
│   │       │           └── update_task.rs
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
            <p>Se você já iniciou o servidor, a pasta <code>tasks-api</code> também pode conter <code>tasks.db</code> e arquivos auxiliares do banco.</p>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.experimenteComXh}>
            <p>Com <code>DELETE /tasks/&#123;id&#125;</code> disponível, inicie a API atualizada na pasta <code>tasks-api</code>. Crie uma tarefa só para este exercício.</p>
            <Code language="bash">{`cargo run
`}</Code>
            <p>Deixe esse terminal aberto. Em outro terminal, envie a requisição com <code>xh</code>.</p>
            <Code language="bash">{`xh --print=hb POST http://127.0.0.1:3000/tasks "name=Teste de exclusão"
`}</Code>
            <p>Copie o <code>id</code> da tarefa criada. Use somente esse ID nos comandos de exclusão do exercício.</p>
            <Code language="bash">{`xh --print=hb DELETE http://127.0.0.1:3000/tasks/ID_DA_TAREFA
`}</Code>
            <p>Substitua <code>ID_DA_TAREFA</code> pelo UUID copiado. A resposta deve ser <strong>204 No Content</strong>, com o corpo vazio. Repita o mesmo comando para ver o <strong>404 Not Found</strong> de uma tarefa que já não existe.</p>
            <p>Pare o servidor com Ctrl+C quando terminar.</p>
            <Glossary terms={["cargo_commands", "xh", "http", "path_query"]} />
          </Chapter>
          <Chapter {...chapters.review}>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
