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
  "Usar o ID recebido na URL para localizar a tarefa",
  "Distinguir tarefa ausente de falha de gravação",
  "Substituir nome e descrição mantendo o identificador",
]

const chapters = {
  atualizeOContrato: { id: "1-escreva-a-operacao-na-aplicacao", title: "1. Atualize o contrato do repositório" },
  implementeOCasoDeUso: { id: "implemente-o-caso-de-uso", title: "2. Implemente o caso de uso de atualização" },
  prepareORepositorioEmMemoria: { id: "4-acrescente-e-rode-os-testes", title: "3. Prepare o repositório em memória" },
  testeOCasoDeUso: { id: "teste-o-caso-de-uso", title: "4. Teste o caso de uso de atualização" },
  rodeOsTestesDaAplicacao: { id: "rode-os-testes-da-aplicacao", title: "5. Rode os testes da aplicação" },
  escrevaAOperacaoNoSqlite: { id: "2-implemente-a-operacao-no-banco", title: "6. Escreva a atualização no SQLite" },
  ligueAOperacaoAoRepositorio: { id: "ligue-a-operacao-ao-repositorio", title: "7. Ligue a atualização ao repositório" },
  testeAOperacaoNoSqlite: { id: "teste-a-operacao-no-turso", title: "8. Teste a atualização no SQLite" },
  prepareOsServicos: { id: "3-conecte-o-servico-e-exponha-a-rota", title: "9. Adicione a atualização aos serviços" },
  escrevaOHandler: { id: "escreva-o-handler-e-registre-a-rota", title: "10. Escreva o handler de atualização" },
  registreARota: { id: "registre-a-rota-de-atualizacao", title: "11. Registre a rota de atualização" },
  testeARotaHttp: { id: "teste-a-rota-http", title: "12. Prepare os testes da rota de atualização" },
  testeAtualizacaoHttp: { id: "teste-a-atualizacao-http", title: "13. Teste atualizações válidas" },
  testeErrosDeAtualizacao: { id: "teste-os-erros-de-atualizacao-http", title: "14. Teste os erros de atualização" },
  rodeASuite: { id: "rode-a-suite-de-testes", title: "15. Rode a suíte de testes" },
  confiraSuaArvoreDeArquivos: { id: "5-confira-sua-arvore-de-arquivos", title: "16. Confira sua árvore de arquivos" },
  experimenteComXh: { id: "experimente-com-xh", title: "17. Experimente a rota com xh" },
  review: { id: "confira-sua-compreensao", title: "18. Confira sua compreensão" },
}

export default function UpdateLesson() {
  const { lesson, total, pagination } = getLessonPage("08-update")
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
          <p>Agora vamos mudar o nome e a descrição de uma tarefa que já existe. O cliente envia o ID na URL e os novos dados no corpo de <code>PUT /tasks/&#123;id&#125;</code>.</p>
          <p>Todos os caminhos e comandos abaixo partem de <code>tasks-api</code>. Crie ou substitua o arquivo pelo bloco completo indicado. Quando um arquivo reaparecer, substitua seu conteúdo pela versão completa mostrada no passo.</p>
          <Chapter {...chapters.atualizeOContrato}>
            <p>Antes de escrever o caso de uso, defina no contrato como o repositório informa se atualizou a tarefa ou se o ID estava ausente.</p>
            <Subchapter id="src-features-task-app-interfaces-task-repository-rs" title={<code>src/features/task/app/interfaces/task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/app/interfaces/task_repository.rs" checkpoint>{`use crate::features::task::domain::task::Task;

#[derive(Debug, PartialEq, Eq)]
pub enum UpdateTaskOutcome {
    Updated,
    NotFound,
}

pub trait TaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String>;

    async fn find_all(&self) -> Result<Vec<Task>, String>;

    async fn update(&self, task: &Task) -> Result<UpdateTaskOutcome, String>;
}
`}</Code>
              <p><code>update</code> recebe a tarefa com os novos dados. O resultado <code>Updated</code> significa que o registro foi encontrado e atualizado. <code>NotFound</code> significa que o ID estava ausente. <code>Err</code> ainda representa falha.</p>
            </Subchapter>
            <Glossary terms={["trait", "enum_match", "option", "result", "async"]} />
          </Chapter>
          <Chapter {...chapters.implementeOCasoDeUso}>
            <p>Com o contrato de <code>update</code> definido, declare <code>update_task</code> e implemente o caso de uso que valida os dados e chama o repositório.</p>
            <Subchapter id="src-features-task-app-usecases-mod-rs" title={<code>src/features/task/app/usecases/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/mod.rs" checkpoint>{`pub mod create_task;
pub mod list_tasks;
pub mod update_task;

#[cfg(test)]
mod tests;
`}</Code>
              <p>Acrescente <code>update_task</code> aos casos de uso. O módulo <code>tests</code> continua sendo carregado apenas nas compilações de teste.</p>
            </Subchapter>
            <Subchapter id="implemente-update-task-rs" title={<code>src/features/task/app/usecases/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/update_task.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
};

pub struct UpdateTask<R> {
    repository: R,
}

impl<R: TaskRepository> UpdateTask<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(
        &self,
        id: String,
        name: String,
        description: Option<String>,
    ) -> Result<Option<Task>, String> {
        let task = Task::new(id, name, description)?;

        match self.repository.update(&task).await? {
            UpdateTaskOutcome::Updated => Ok(Some(task)),
            UpdateTaskOutcome::NotFound => Ok(None),
        }
    }
}
`}</Code>
              <p>O caso de uso passa o ID recebido a <code>Task::new</code> para validar os novos dados. Se o repositório atualizar a tarefa, devolve <code>Ok(Some(task))</code>. Se o ID estiver ausente, devolve <code>Ok(None)</code>. Um erro de validação ou persistência sai como <code>Err</code>.</p>
            </Subchapter>
            <Glossary terms={["generics", "result", "option", "question_mark", "enum_match", "domain_validation"]} />
          </Chapter>
          <Chapter {...chapters.prepareORepositorioEmMemoria}>
            <p>Para testar a atualização na aplicação, acrescente ao repositório em memória uma operação que procure pelo ID e substitua apenas a tarefa encontrada.</p>
            <Subchapter id="src-features-task-app-usecases-test-repository-rs" title={<code>src/features/task/app/usecases/tests/support.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/support.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
};
use std::sync::{Arc, Mutex};

#[derive(Clone, Default)]
pub struct InMemoryTaskRepository {
    pub tasks: Arc<Mutex<Vec<Task>>>,
    pub fail_on_save: bool,
    pub fail_on_find: bool,
    pub fail_on_update: bool,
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
}
`}</Code>
              <p>A busca pelo ID encontra a posição que devemos atualizar no vetor. O fake usa as mesmas variantes de resultado do contrato e permite simular erro.</p>
            </Subchapter>
            <Glossary terms={["test_double", "mutex", "vec", "iterators", "closures", "clone", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.testeOCasoDeUso}>
            <p>Use o repositório em memória para conferir a atualização, a rejeição de dados inválidos, a ausência da tarefa e uma falha de gravação.</p>
            <Subchapter id="src-features-task-app-usecases-tests-mod-rs" title={<code>src/features/task/app/usecases/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/mod.rs" checkpoint>{`mod create_task;
mod list_tasks;
mod support;
mod update_task;
`}</Code>
              <p>Acrescente <code>mod update_task;</code> à lista de módulos de teste. Os arquivos das etapas anteriores continuam declarados.</p>
            </Subchapter>
            <Subchapter id="src-features-task-app-usecases-update-task-rs" title={<code>src/features/task/app/usecases/tests/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/tests/update_task.rs" checkpoint>{`use crate::features::task::{
    app::{
        interfaces::task_repository::TaskRepository,
        usecases::{tests::support::InMemoryTaskRepository, update_task::UpdateTask},
    },
    domain::task::Task,
};

async fn prepared_repository() -> InMemoryTaskRepository {
    let repository = InMemoryTaskRepository::default();

    let task = Task::new(
        "1".to_string(),
        "Original".to_string(),
        Some("Descrição".to_string()),
    )
    .unwrap();

    repository.save(&task).await.unwrap();

    repository
}

async fn check_update(description: Option<String>) {
    let repository = prepared_repository().await;
    let usecase = UpdateTask::new(repository.clone());
    let other = Task::new(
        "2".to_string(),
        "Outra".to_string(),
        Some("Preservar".to_string()),
    )
    .unwrap();
    repository.save(&other).await.unwrap();
    let task = usecase
        .execute(
            "1".to_string(),
            "  Revisar Rust  ".to_string(),
            description.clone(),
        )
        .await
        .unwrap()
        .unwrap();
    assert_eq!(task.id, "1");
    assert_eq!(task.name, "Revisar Rust");
    assert_eq!(task.description, description);
    let stored = repository.find_all().await.unwrap();
    assert_eq!(stored.len(), 2);
    let updated = stored.iter().find(|item| item.id == "1").unwrap();
    assert_eq!(updated.name, task.name);
    assert_eq!(updated.description, description);
    let preserved = stored.iter().find(|item| item.id == other.id).unwrap();
    assert_eq!(preserved.name, other.name);
    assert_eq!(preserved.description, other.description);
}

#[tokio::test]
async fn updates_only_requested_task_and_preserves_identity() {
    check_update(Some("Nova descrição".to_string())).await;
}

#[tokio::test]
async fn removes_previous_description() {
    check_update(None).await;
}

#[tokio::test]
async fn returns_none_without_inserting_missing_task() {
    let repository = prepared_repository().await;
    let usecase = UpdateTask::new(repository.clone());

    let result = usecase
        .execute("missing".to_string(), "Nome".to_string(), None)
        .await
        .unwrap();

    assert!(result.is_none());
    assert_eq!(repository.find_all().await.unwrap().len(), 1);
}

#[tokio::test]
async fn invalid_fields_leave_task_unchanged() {
    let repository = prepared_repository().await;
    let usecase = UpdateTask::new(repository.clone());

    for (name, description) in [
        ("   ".to_string(), None),
        ("Nome".to_string(), Some("a".repeat(5_001))),
    ] {
        let result = usecase.execute("1".to_string(), name, description).await;

        assert!(result.is_err());
    }

    let stored = repository.find_all().await.unwrap();

    assert_eq!(stored[0].name, "Original");
    assert_eq!(stored[0].description, Some("Descrição".to_string()));
}

#[tokio::test]
async fn returns_repository_failure() {
    let original = Task::new(
        "1".to_string(),
        "Original".to_string(),
        Some("Descrição".to_string()),
    )
    .unwrap();
    let repository = InMemoryTaskRepository {
        fail_on_update: true,
        ..Default::default()
    };

    repository.save(&original).await.unwrap();

    let usecase = UpdateTask::new(repository.clone());
    let result = usecase
        .execute("1".to_string(), "Nome".to_string(), None)
        .await;

    assert_eq!(result.unwrap_err(), "falha simulada ao atualizar a tarefa");
    let stored = repository.tasks.lock().unwrap();
    assert_eq!(stored.len(), 1);
    assert_eq!(stored[0].name, original.name);
    assert_eq!(stored[0].description, original.description);
}
`}</Code>
              <p><strong>Aplicação · 5 testes novos.</strong> Os cenários conferem a atualização válida, a retirada da descrição, a ausência da tarefa, os dados inválidos e a falha do repositório.</p>
            </Subchapter>
            <Glossary terms={["test_double", "tokio", "tests", "unwrap", "enum_match", "result"]} />
          </Chapter>
          <Chapter {...chapters.rodeOsTestesDaAplicacao}>
            <p>Com os cenários escritos, vamos rodar os testes da aplicação, que usam o repositório em memória.</p>
            <Subchapter id="update-provisorio" title="Mantenha o adaptador compilável">
              <p>O Cargo compila a crate inteira, mesmo quando filtramos os testes. Como o contrato passou a exigir <code>update</code>, use esta versão provisória do adaptador até implementar a operação no SQLite. Os testes do caso de uso chamam o repositório em memória.</p>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/sqlite_task_repository.rs">{`use sqlx::SqlitePool;

use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
    infra::repositories::sqlite::{find_tasks::find_tasks, save_task::save_task},
};

#[derive(Clone)]
pub struct SqliteTaskRepository {
    database: SqlitePool,
}

impl SqliteTaskRepository {
    pub fn new(database: SqlitePool) -> Self {
        Self { database }
    }
}

impl TaskRepository for SqliteTaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String> {
        save_task(&self.database, task).await
    }

    async fn find_all(&self) -> Result<Vec<Task>, String> {
        find_tasks(&self.database).await
    }

    async fn update(&self, _task: &Task) -> Result<UpdateTaskOutcome, String> {
        Err("atualização de tarefas ainda não implementada".to_string())
    }
}
`}</Code>
              <p>A versão provisória completa a implementação da trait para o Cargo poder compilar o projeto. A operação real do banco entra no próximo capítulo.</p>
            </Subchapter>
            <p>Na raiz de <code>tasks-api</code>, rode os testes do caso de uso.</p>
            <Code language="bash">{`cargo test features::task::app::usecases::tests::update_task
`}</Code>
            <p>O resumo deve mostrar <strong>5 testes aprovados</strong>.</p>
            <Glossary terms={["cargo_commands", "trait", "tests"]} />
          </Chapter>
          <Chapter {...chapters.escrevaAOperacaoNoSqlite}>
            <p>Com o caso de uso testado em memória, implemente a atualização no SQLite e trate o caso em que nenhuma linha corresponde ao identificador.</p>
            <Subchapter id="src-features-task-infra-turso-mod-rs" title={<code>src/features/task/infra/repositories/sqlite/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/mod.rs" checkpoint>{`mod find_tasks;
mod save_task;
mod task_row;
mod update_task;

pub mod sqlite_task_repository;

#[cfg(test)]
mod tests;
`}</Code>
              <p><code>mod update_task;</code> declara o novo arquivo da operação. A declaração da suíte de persistência permanece no mesmo módulo.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-update-task-rs" title={<code>src/features/task/infra/repositories/sqlite/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/update_task.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::task::{
    app::interfaces::task_repository::UpdateTaskOutcome, domain::task::Task,
};

pub async fn update_task(database: &SqlitePool, task: &Task) -> Result<UpdateTaskOutcome, String> {
    let result = sqlx::query("UPDATE tasks SET name = ?1, description = ?2 WHERE id = ?3")
        .bind(task.name.as_str())
        .bind(task.description.as_deref())
        .bind(task.id.as_str())
        .execute(database)
        .await
        .map_err(|_| "não foi possível atualizar a tarefa".to_string())?;

    Ok(if result.rows_affected() > 0 {
        UpdateTaskOutcome::Updated
    } else {
        UpdateTaskOutcome::NotFound
    })
}
`}</Code>
              <p>O <code>UPDATE</code> altera <code>name</code> e <code>description</code>. O <code>WHERE id = ?3</code> limita a alteração à tarefa daquele ID. As chamadas a <code>.bind()</code> fornecem nome, descrição e ID na ordem dos parâmetros. <code>description.as_deref()</code> empresta o texto quando ele existe e deixa <code>None</code> virar <code>NULL</code>.</p>
              <p><code>execute(database)</code> devolve o resultado da instrução. <code>rows_affected()</code> informa quantas linhas o SQLite encontrou para atualizar. Uma linha produz <code>Updated</code>, inclusive ao repetir a atualização com os mesmos valores. Zero indica que o ID não foi encontrado e produz <code>NotFound</code>. Basta executar o <code>UPDATE</code> para distinguir os dois casos.</p>
              <p>Se a instrução falhar, por exemplo porque a tabela está indisponível, <code>map_err</code> devolve um erro de persistência. O handler vai tratar essa falha separadamente do <code>404 Not Found</code>.</p>
            </Subchapter>
            <Glossary terms={["sqlx", "sql_parameters", "option", "ownership", "enum_match", "map_err", "question_mark", "result"]} />
          </Chapter>
          <Chapter {...chapters.ligueAOperacaoAoRepositorio}>
            <p>Com a operação SQL pronta, implemente <code>update</code> no repositório para devolver à aplicação o resultado da atualização. Substitua a versão provisória do adaptador pelo arquivo completo abaixo.</p>
            <Subchapter id="src-features-task-infra-turso-turso-task-repository-rs" title={<code>src/features/task/infra/repositories/sqlite/sqlite_task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/sqlite_task_repository.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
    infra::repositories::sqlite::{
        find_tasks::find_tasks, save_task::save_task, update_task::update_task,
    },
};

#[derive(Clone)]
pub struct SqliteTaskRepository {
    database: SqlitePool,
}

impl SqliteTaskRepository {
    pub fn new(database: SqlitePool) -> Self {
        Self { database }
    }
}

impl TaskRepository for SqliteTaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String> {
        save_task(&self.database, task).await
    }

    async fn find_all(&self) -> Result<Vec<Task>, String> {
        find_tasks(&self.database).await
    }

    async fn update(&self, task: &Task) -> Result<UpdateTaskOutcome, String> {
        update_task(&self.database, task).await
    }
}
`}</Code>
              <p>O adaptador implementa o novo método chamando <code>update_task</code>. Os métodos de criação e consulta continuam no mesmo repositório.</p>
            </Subchapter>
            <Glossary terms={["trait", "enum_match", "sqlx", "async", "result"]} />
          </Chapter>
          <Chapter {...chapters.testeAOperacaoNoSqlite}>
            <p>Antes de expor a atualização por HTTP, teste a operação pelo próprio repositório. Os testes chamam <code>update()</code> com um banco SQLite em memória.</p>
            <Subchapter id="src-features-task-infra-turso-tests-mod-rs" title={<code>src/features/task/infra/repositories/sqlite/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/mod.rs" checkpoint>{`mod queries;
mod saves;
mod support;
mod updates;
`}</Code>
              <p>Acrescente o arquivo da operação à suíte do adaptador.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-tests-updates-rs" title={<code>src/features/task/infra/repositories/sqlite/tests/updates.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/sqlite/tests/updates.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
    infra::repositories::sqlite::{
        sqlite_task_repository::SqliteTaskRepository, tests::support::test_database,
    },
};

async fn check_update(description: Option<String>) {
    let database = test_database().await;
    let repository = SqliteTaskRepository::new(database);

    for id in ["1", "2"] {
        let task = Task::new(
            id.to_string(),
            "Original".to_string(),
            Some("Descrição".to_string()),
        )
        .unwrap();

        repository.save(&task).await.unwrap();
    }

    let task = Task::new("1".to_string(), "Novo".to_string(), description.clone()).unwrap();

    assert_eq!(
        repository.update(&task).await.unwrap(),
        UpdateTaskOutcome::Updated
    );
    assert_eq!(
        repository.update(&task).await.unwrap(),
        UpdateTaskOutcome::Updated
    );

    let tasks = repository.find_all().await.unwrap();

    assert_eq!(tasks.len(), 2);

    let updated = tasks.iter().find(|task| task.id == "1").unwrap();

    assert_eq!(updated.name, "Novo");
    assert_eq!(updated.description, description);

    let other = tasks.iter().find(|task| task.id == "2").unwrap();

    assert_eq!(other.name, "Original");
    assert_eq!(other.description, Some("Descrição".to_string()));
}

#[tokio::test]
async fn updates_only_requested_task_and_supports_repeated_put() {
    check_update(Some("Nova descrição".to_string())).await;
}

#[tokio::test]
async fn removes_previous_description() {
    check_update(None).await;
}

#[tokio::test]
async fn missing_task_returns_not_found_without_inserting() {
    let database = test_database().await;
    let repository = SqliteTaskRepository::new(database);

    let task = Task::new("missing".to_string(), "Nome".to_string(), None).unwrap();

    assert_eq!(
        repository.update(&task).await.unwrap(),
        UpdateTaskOutcome::NotFound
    );
    assert!(repository.find_all().await.unwrap().is_empty());
}

#[tokio::test]
async fn returns_update_failure() {
    let database = test_database().await;

    sqlx::query("DROP TABLE tasks")
        .execute(&database)
        .await
        .unwrap();

    let repository = SqliteTaskRepository::new(database);

    let task = Task::new("1".to_string(), "Nome".to_string(), None).unwrap();

    assert_eq!(
        repository.update(&task).await.unwrap_err(),
        "não foi possível atualizar a tarefa"
    );
}
`}</Code>
              <p><strong>SQLite · 4 testes novos.</strong> As verificações conferem atualização seletiva, repetição da mesma atualização, remoção da descrição, ID ausente e falha técnica.</p>
            </Subchapter>
            <p>Na raiz de <code>tasks-api</code>, execute os testes do repositório para a atualização.</p>
            <Code language="bash">{`cargo test features::task::infra::repositories::sqlite::tests::updates
`}</Code>
            <p>O resumo deve mostrar <strong>4 testes aprovados</strong>.</p>
            <Glossary terms={["memory_db", "sql_parameters", "tokio", "tests", "unwrap", "enum_match", "option"]} />
          </Chapter>
          <Chapter {...chapters.prepareOsServicos}>
            <p id="complete-a-montagem-dos-servicos" class="scroll-mt-4">Com a atualização verificada no SQLite, substitua <code>services.rs</code> pelo arquivo completo abaixo. Ele adiciona <code>UpdateTask</code> a <code>TaskServices</code> e preserva o teste da aula de criação.</p>
            <Subchapter id="prepare-os-servicos" title={<code id="src-features-task-infra-services-rs" class="scroll-mt-4">src/features/task/infra/services.rs</code>}>
              <Code language="rust" path="src/features/task/infra/services.rs" checkpoint>{`use sqlx::SqlitePool;

use crate::features::task::{
    app::usecases::{create_task::CreateTask, list_tasks::ListTasks, update_task::UpdateTask},
    infra::repositories::sqlite::sqlite_task_repository::SqliteTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<SqliteTaskRepository>,
    pub list: ListTasks<SqliteTaskRepository>,
    pub update: UpdateTask<SqliteTaskRepository>,
}

impl TaskServices {
    pub fn new(database: SqlitePool) -> Self {
        let repository = SqliteTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository.clone()),
            list: ListTasks::new(repository.clone()),
            update: UpdateTask::new(repository),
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
              <p>Acrescente <code>update</code> aos serviços. Ele recebe um repositório que acessa o mesmo banco usado pelas outras operações.</p>
            </Subchapter>
            <Glossary terms={["generics", "clone", "ownership", "sqlx"]} />
          </Chapter>
          <Chapter {...chapters.escrevaOHandler}>
            <p>Com o serviço disponível, passe para a camada HTTP. Declare o módulo e escreva o handler que lê o ID na URL, valida os novos dados e converte o resultado em resposta HTTP.</p>
            <Subchapter id="src-features-task-infra-http-mod-rs" title={<code>src/features/task/infra/http/axum/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/mod.rs" checkpoint>{`pub mod create_task;
pub mod list_tasks;
pub mod routes;
pub mod task_response;
pub mod update_task;
`}</Code>
              <p>Declare <code>update_task</code> antes de escrever o novo handler.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-http-update-task-rs" title={<code>src/features/task/infra/http/axum/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/update_task.rs" checkpoint>{`use std::sync::Arc;

use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
};
use serde::Deserialize;

use crate::features::task::{
    domain::task::{validate_description, validate_name},
    infra::{http::axum::task_response::TaskResponse, services::TaskServices},
};

#[derive(Deserialize)]
pub struct UpdateTaskRequest {
    name: String,
    description: Option<String>,
}

pub async fn update_task(
    State(services): State<Arc<TaskServices>>,
    Path(id): Path<String>,
    Json(request): Json<UpdateTaskRequest>,
) -> Result<Json<TaskResponse>, (StatusCode, String)> {
    let name = validate_name(request.name).map_err(|message| (StatusCode::BAD_REQUEST, message))?;

    let description = match request.description {
        Some(text) => {
            Some(validate_description(text).map_err(|message| (StatusCode::BAD_REQUEST, message))?)
        }
        None => None,
    };

    let task = services
        .update
        .execute(id, name, description)
        .await
        .map_err(|_| {
            (
                StatusCode::INTERNAL_SERVER_ERROR,
                "não foi possível atualizar a tarefa".to_string(),
            )
        })?
        .ok_or((StatusCode::NOT_FOUND, "tarefa não encontrada".to_string()))?;

    Ok(Json(task.into()))
}
`}</Code>
              <p><code>Path&lt;String&gt;</code> retira o ID da URL. O JSON fornece o nome e a descrição. Se o cliente omitir a descrição ou enviar <code>null</code>, o novo valor será <code>None</code> e a descrição anterior será removida.</p>
              <p>Depois de validar a entrada e executar a atualização, <code>ok_or</code> transforma <code>None</code> em 404. Uma falha do repositório vira 500 e uma tarefa atualizada volta como JSON.</p>
            </Subchapter>
            <Glossary terms={["router", "extractors", "state", "dto", "serde", "option", "enum_match", "into_response"]} />
          </Chapter>
          <Chapter {...chapters.registreARota}>
            <p>Com o handler pronto, associe-o ao método <code>PUT</code> no caminho de uma tarefa específica.</p>
            <Subchapter id="src-features-task-infra-http-routes-rs" title={<code>src/features/task/infra/http/axum/routes.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/routes.rs" checkpoint>{`use crate::features::task::infra::{
    http::axum::{create_task::create_task, list_tasks::list_tasks, update_task::update_task},
    services::TaskServices,
};

use axum::{
    Router,
    routing::{post, put},
};
use std::sync::Arc;

pub fn router() -> Router<Arc<TaskServices>> {
    Router::new()
        .route("/tasks", post(create_task).get(list_tasks))
        .route("/tasks/{id}", put(update_task))
}
`}</Code>
              <p><code>put(update_task)</code> registra o método PUT no caminho de uma tarefa específica, <code>/tasks/&#123;id&#125;</code>.</p>
            </Subchapter>
            <Glossary terms={["router", "http", "path_query"]} />
          </Chapter>
          <Chapter {...chapters.testeARotaHttp}>
            <p>Agora envie requisições <code>PUT</code> ao router para conferir a resposta, os dados persistidos e a rejeição de entradas inválidas.</p>
            <Subchapter id="src-app-tests-mod-rs" title={<code>src/app/tests/mod.rs</code>}>
              <Code language="rust" path="src/app/tests/mod.rs" checkpoint>{`mod create_task;
mod create_task_errors;
mod list_tasks;
mod support;
mod update_task;
mod update_task_errors;
`}</Code>
              <p>Acrescente os cenários da nova rota aos testes do router.</p>
            </Subchapter>
            <Subchapter id="src-app-tests-update-support-rs" title={<code>src/app/tests/support.rs</code>}>
              <Code language="rust" path="src/app/tests/support.rs" checkpoint>{`use std::sync::Arc;

use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, StatusCode},
    response::Response,
};
use serde_json::{Value, json};
use sqlx::SqlitePool;
use tower::ServiceExt;

use crate::{
    features::task::infra::services::TaskServices,
    infra::database::sqlite::connection::open_database,
};

pub async fn test_app() -> (Router, SqlitePool) {
    let database = open_database(":memory:").await.unwrap();
    let app = crate::app::router::router(Arc::new(TaskServices::new(database.clone())));

    (app, database)
}

pub async fn request(
    app: &Router,
    method: &str,
    uri: &str,
    body: &str,
    content_type: &str,
) -> Response {
    app.clone()
        .oneshot(
            Request::builder()
                .method(method)
                .uri(uri)
                .header("content-type", content_type)
                .body(Body::from(body.to_owned()))
                .unwrap(),
        )
        .await
        .unwrap()
}

pub async fn text_body(response: Response) -> String {
    let bytes = to_bytes(response.into_body(), 1024 * 1024).await.unwrap();

    String::from_utf8(bytes.to_vec()).unwrap()
}

pub async fn task_count(database: &SqlitePool) -> i64 {
    sqlx::query_scalar("SELECT COUNT(*) FROM tasks")
        .fetch_one(database)
        .await
        .unwrap()
}

pub async fn json_body(response: Response) -> Value {
    assert_eq!(response.headers()["content-type"], "application/json");
    serde_json::from_str(&text_body(response).await).expect("a resposta deveria conter JSON válido")
}

pub async fn create_task(app: &Router, name: &str, description: Option<&str>) -> Value {
    let body = json!({"name": name, "description": description});
    let response = request(app, "POST", "/tasks", &body.to_string(), "application/json").await;
    assert_eq!(response.status(), StatusCode::CREATED);
    json_body(response).await
}

pub async fn put_task(app: &Router, id: &str, body: &str) -> Response {
    request(
        app,
        "PUT",
        &format!("/tasks/{id}"),
        body,
        "application/json",
    )
    .await
}
`}</Code>
              <p>Substitua o arquivo de apoio pela versão completa. <code>put_task</code> usa <code>request</code> para montar <code>PUT /tasks/&#123;id&#125;</code>, um passo compartilhado pelos testes de sucesso e de erro.</p>
            </Subchapter>
            <Glossary terms={["modules", "http_tests", "http", "path_query", "json_format", "tokio", "sqlx"]} />
          </Chapter>
          <Chapter {...chapters.testeAtualizacaoHttp}>
            <p>Com a função de apoio disponível, envie atualizações válidas e consulte o banco para conferir o resultado.</p>
            <Subchapter id="src-app-tests-update-task-rs" title={<code>src/app/tests/update_task.rs</code>}>
              <Code language="rust" path="src/app/tests/update_task.rs" checkpoint>{`use axum::http::StatusCode;
use serde_json::{Value, json};

use crate::app::tests::support::{create_task, json_body, put_task, task_count, test_app};

#[tokio::test]
async fn updates_task_and_preserves_id() {
    let (app, database) = test_app().await;
    let original = create_task(&app, "Original", Some("Descrição anterior")).await;
    let other = create_task(&app, "Outra", Some("Preservar")).await;
    let id = original["id"].as_str().unwrap();

    let response = put_task(
        &app,
        id,
        r#"{"name":"  Revisar Rust  ","description":"Nova descrição"}"#,
    )
    .await;

    assert_eq!(response.status(), StatusCode::OK);

    let updated: Value = json_body(response).await;

    assert_eq!(
        updated,
        json!({
            "id": id,
            "name": "Revisar Rust",
            "description": "Nova descrição"
        })
    );

    let (name, description): (String, Option<String>) =
        sqlx::query_as("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(id)
            .fetch_one(&database)
            .await
            .unwrap();

    assert_eq!(name, "Revisar Rust");
    assert_eq!(description.as_deref(), Some("Nova descrição"));

    assert_eq!(task_count(&database).await, 2);
    let other_id = other["id"].as_str().unwrap();
    let (name, description): (String, Option<String>) =
        sqlx::query_as("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(other_id)
            .fetch_one(&database)
            .await
            .unwrap();
    assert_eq!(name, "Outra");
    assert_eq!(description.as_deref(), Some("Preservar"));
}

#[tokio::test]
async fn absent_or_null_description_removes_previous_value() {
    let (app, database) = test_app().await;

    for body in [
        r#"{"name":"Revisar"}"#,
        r#"{"name":"Revisar","description":null}"#,
    ] {
        let original = create_task(&app, "Original", Some("Descrição anterior")).await;
        let id = original["id"].as_str().unwrap();

        let response = put_task(&app, id, body).await;

        assert_eq!(response.status(), StatusCode::OK);

        let updated: Value = json_body(response).await;

        assert_eq!(updated["description"], Value::Null);

        let description: Option<String> =
            sqlx::query_scalar("SELECT description FROM tasks WHERE id = ?1")
                .bind(id)
                .fetch_one(&database)
                .await
                .unwrap();

        assert_eq!(description, None);
    }
}
`}</Code>
              <p>Os cenários comparam a resposta do <code>PUT</code> com os valores gravados. Eles verificam a identidade da tarefa, a preservação dos demais registros e a remoção da descrição quando ela vem ausente ou nula.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "http", "sqlx", "option", "json_format", "tokio", "tests"]} />
          </Chapter>
          <Chapter {...chapters.testeErrosDeAtualizacao}>
            <p>Com o caminho de sucesso coberto, confira as respostas para IDs ausentes, entradas inválidas e falhas de persistência.</p>
            <Subchapter id="src-app-tests-update-task-errors-rs" title={<code>src/app/tests/update_task_errors.rs</code>}>
              <Code language="rust" path="src/app/tests/update_task_errors.rs" checkpoint>{`use axum::http::StatusCode;
use serde_json::json;

use crate::app::tests::support::{create_task, put_task, task_count, test_app, text_body};

#[tokio::test]
async fn missing_task_returns_not_found() {
    let (app, database) = test_app().await;

    let response = put_task(
        &app,
        &uuid::Uuid::new_v4().to_string(),
        r#"{"name":"Revisar"}"#,
    )
    .await;

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
    assert_eq!(text_body(response).await, "tarefa não encontrada");
    assert_eq!(task_count(&database).await, 0);
}

#[tokio::test]
async fn rejects_invalid_requests_without_changing_task() {
    let (app, database) = test_app().await;
    let original = create_task(&app, "Original", Some("Descrição anterior")).await;
    let id = original["id"].as_str().unwrap();

    for (body, expected) in [
        (json!({"name":"   "}).to_string(), StatusCode::BAD_REQUEST),
        (
            json!({"name":"a".repeat(201)}).to_string(),
            StatusCode::BAD_REQUEST,
        ),
        (
            json!({
                "name":"Nome",
                "description":"a".repeat(5_001)
            })
            .to_string(),
            StatusCode::BAD_REQUEST,
        ),
        ("{}".to_string(), StatusCode::UNPROCESSABLE_ENTITY),
        (
            r#"{"name":123}"#.to_string(),
            StatusCode::UNPROCESSABLE_ENTITY,
        ),
        (r#"{"name":"#.to_string(), StatusCode::BAD_REQUEST),
    ] {
        assert_eq!(put_task(&app, id, &body).await.status(), expected);
    }

    let (name, description): (String, Option<String>) =
        sqlx::query_as("SELECT name, description FROM tasks WHERE id = ?1")
            .bind(id)
            .fetch_one(&database)
            .await
            .unwrap();

    assert_eq!(name, "Original");
    assert_eq!(description.as_deref(), Some("Descrição anterior"));
}

#[tokio::test]
async fn persistence_failure_returns_internal_server_error() {
    let (app, database) = test_app().await;

    sqlx::query("DROP TABLE tasks")
        .execute(&database)
        .await
        .unwrap();

    let response = put_task(&app, "missing", r#"{"name":"Nome"}"#).await;

    assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);

    assert_eq!(
        text_body(response).await,
        "não foi possível atualizar a tarefa"
    );
}
`}</Code>
              <p>Os testes conferem os códigos de erro e usam o banco em memória para verificar se uma requisição rejeitada preserva os dados.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "http", "sqlx", "json_format", "tokio", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.rodeASuite}>
            <p>Com os testes do <code>PUT</code> no lugar, rode a suíte na raiz de <code>tasks-api</code> para verificar todas as operações da API.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resumo deve mostrar <strong>48 testes aprovados</strong>. Os testes com mais de uma tarefa conferem que o PUT preserva os outros registros.</p>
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
│   │       ├── create_task_errors.rs
│   │       ├── list_tasks.rs
│   │       ├── mod.rs
│   │       ├── support.rs
│   │       ├── update_task.rs
│   │       └── update_task_errors.rs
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
│   │       │       ├── list_tasks.rs
│   │       │       ├── mod.rs
│   │       │       ├── tests/
│   │       │       │   ├── create_task.rs
│   │       │       │   ├── list_tasks.rs
│   │       │       │   ├── mod.rs
│   │       │       │   ├── support.rs
│   │       │       │   └── update_task.rs
│   │       │       └── update_task.rs
│   │       ├── domain/
│   │       │   ├── mod.rs
│   │       │   ├── task.rs
│   │       │   └── tests.rs
│   │       ├── infra/
│   │       │   ├── http/
│   │       │   │   ├── axum/
│   │       │   │   │   ├── create_task.rs
│   │       │   │   │   ├── list_tasks.rs
│   │       │   │   │   ├── mod.rs
│   │       │   │   │   ├── routes.rs
│   │       │   │   │   ├── task_response.rs
│   │       │   │   │   └── update_task.rs
│   │       │   │   └── mod.rs
│   │       │   ├── mod.rs
│   │       │   ├── repositories/
│   │       │   │   ├── mod.rs
│   │       │   │   └── sqlite/
│   │       │   │       ├── find_tasks.rs
│   │       │   │       ├── mod.rs
│   │       │   │       ├── save_task.rs
│   │       │   │       ├── sqlite_task_repository.rs
│   │       │   │       ├── task_row.rs
│   │       │   │       ├── tests/
│   │       │   │       │   ├── mod.rs
│   │       │   │       │   ├── queries.rs
│   │       │   │       │   ├── saves.rs
│   │       │   │       │   ├── support.rs
│   │       │   │       │   └── updates.rs
│   │       │   │       └── update_task.rs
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
            <p>Se você já iniciou o servidor, a pasta <code>tasks-api</code> também pode conter <code>tasks.db</code> e arquivos auxiliares do banco.</p>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.experimenteComXh}>
            <p>Com a rota de atualização pronta, rode a versão atualizada da API na pasta <code>tasks-api</code> e atualize a tarefa do exercício anterior.</p>
            <Code language="bash">{`cargo run
`}</Code>
            <p>Deixe o servidor rodando e abra outro terminal. Substitua <code>ID_DA_TAREFA</code> pelo UUID retornado na criação. Se precisar recuperar o ID, execute primeiro o comando <code>GET</code> mostrado abaixo.</p>
            <Code language="bash">{`xh --print=hb PUT http://127.0.0.1:3000/tasks/ID_DA_TAREFA "name=Revisar Rust" "description=Fazer exercícios"
`}</Code>
            <p>O <strong>200 OK</strong> deve mostrar o mesmo ID e os novos campos.</p>
            <Code language="bash">{`xh --print=hb GET http://127.0.0.1:3000/tasks
`}</Code>
            <p>Confira se a listagem também mostra o novo nome para o mesmo ID.</p>
            <p>Pare o servidor com Ctrl+C quando terminar.</p>
            <Glossary terms={["cargo_commands", "xh", "http", "path_query", "json_format"]} />
          </Chapter>
          <Chapter {...chapters.review}>
            <p>Depois de experimentar o PUT, retome a validação dos campos e o resultado para um ID ausente.</p>
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
