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
  "Usar o ID recebido na URL para localizar a tarefa",
  "Distinguir tarefa ausente de falha de gravação",
  "Substituir nome e descrição mantendo o identificador",
]

const chapters = {
  atualizeOContrato: { id: "1-escreva-a-operacao-na-aplicacao", title: "1. Atualize o contrato do repositório" },
  implementeOCasoDeUso: { id: "implemente-o-caso-de-uso", title: "2. Implemente o caso de uso de atualização" },
  prepareORepositorioEmMemoria: { id: "4-acrescente-e-rode-os-testes", title: "3. Prepare o repositório em memória" },
  testeOCasoDeUso: { id: "teste-o-caso-de-uso", title: "4. Teste o caso de uso de atualização" },
  escrevaAOperacaoNoTurso: { id: "2-implemente-a-operacao-no-banco", title: "5. Escreva a atualização no Turso" },
  ligueAOperacaoAoRepositorio: { id: "ligue-a-operacao-ao-repositorio", title: "6. Ligue a atualização ao repositório" },
  testeAOperacaoNoTurso: { id: "teste-a-operacao-no-turso", title: "7. Teste a atualização no Turso" },
  prepareOsServicos: { id: "3-conecte-o-servico-e-exponha-a-rota", title: "8. Adicione a atualização aos serviços" },
  escrevaOHandler: { id: "escreva-o-handler-e-registre-a-rota", title: "9. Escreva o handler de atualização" },
  registreARota: { id: "registre-a-rota-de-atualizacao", title: "10. Registre a rota de atualização" },
  testeARotaHttp: { id: "teste-a-rota-http", title: "11. Teste a rota de atualização" },
  rodeASuite: { id: "rode-a-suite-de-testes", title: "12. Rode a suíte de testes" },
  confiraSuaArvoreDeArquivos: { id: "5-confira-sua-arvore-de-arquivos", title: "13. Confira sua árvore de arquivos" },
  experimenteComXh: { id: "experimente-com-xh", title: "14. Experimente a rota com xh" },
  review: { id: "confira-sua-compreensao", title: "15. Confira sua compreensão" },
}

export default function UpdateLesson() {
  const { lesson, total, pagination } = getLessonPage("08-update")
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
          <p>Agora vamos mudar o nome e a descrição de uma tarefa que já existe. O cliente envia o ID na URL e os novos dados no corpo de <code>PUT /tasks/&#123;id&#125;</code>.</p>
          <p>Todos os caminhos e comandos abaixo partem de <code>tasks-api</code>. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.</p>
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
mod test_repository;
`}</Code>
              <p>Acrescente <code>update_task</code> aos casos de uso. A declaração que carrega o repositório em memória continua disponível para os testes.</p>
            </Subchapter>
            <Subchapter id="implemente-update-task-rs" title={<code>src/features/task/app/usecases/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/update_task.rs">{`use crate::features::task::{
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
            <Subchapter id="src-features-task-app-usecases-test-repository-rs" title={<code>src/features/task/app/usecases/test_repository.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/test_repository.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
};
use std::sync::Mutex;

#[derive(Default)]
pub struct InMemoryTaskRepository {
    pub tasks: Mutex<Vec<Task>>,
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
            <Subchapter id="src-features-task-app-usecases-update-task-rs" title={<code>src/features/task/app/usecases/update_task.rs</code>}>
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

#[cfg(test)]
mod tests {
    use crate::features::task::app::usecases::test_repository::InMemoryTaskRepository;
    use crate::features::task::app::usecases::update_task::*;

    async fn prepared_usecase() -> UpdateTask<InMemoryTaskRepository> {
        let repository = InMemoryTaskRepository::default();

        let task = Task::new(
            "1".to_string(),
            "Original".to_string(),
            Some("Descrição".to_string()),
        )
        .unwrap();

        repository.save(&task).await.unwrap();

        UpdateTask::new(repository)
    }

    async fn check_update(description: Option<String>) {
        let usecase = prepared_usecase().await;
        let other = Task::new(
            "2".to_string(),
            "Outra".to_string(),
            Some("Preservar".to_string()),
        )
        .unwrap();
        usecase.repository.save(&other).await.unwrap();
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
        let stored = usecase.repository.find_all().await.unwrap();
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
        let usecase = prepared_usecase().await;

        let result = usecase
            .execute("missing".to_string(), "Nome".to_string(), None)
            .await
            .unwrap();

        assert!(result.is_none());
        assert_eq!(usecase.repository.find_all().await.unwrap().len(), 1);
    }

    #[tokio::test]
    async fn invalid_fields_leave_task_unchanged() {
        let usecase = prepared_usecase().await;

        for (name, description) in [
            ("   ".to_string(), None),
            ("Nome".to_string(), Some("a".repeat(5_001))),
        ] {
            let result = usecase.execute("1".to_string(), name, description).await;

            assert!(result.is_err());
        }

        let stored = usecase.repository.find_all().await.unwrap();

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
            tasks: std::sync::Mutex::new(vec![original.clone()]),
            fail_on_update: true,
            ..Default::default()
        };

        let usecase = UpdateTask::new(repository);
        let result = usecase
            .execute("1".to_string(), "Nome".to_string(), None)
            .await;

        assert_eq!(result.unwrap_err(), "falha simulada ao atualizar a tarefa");
        let stored = usecase.repository.tasks.lock().unwrap();
        assert_eq!(stored.len(), 1);
        assert_eq!(stored[0].name, original.name);
        assert_eq!(stored[0].description, original.description);
    }
}
`}</Code>
              <p><strong>Aplicação · 5 testes novos.</strong> Os cenários conferem a atualização válida, a retirada da descrição, a ausência da tarefa, os dados inválidos e a falha do repositório.</p>
            </Subchapter>
            <Subchapter id="update-provisorio" title="Mantenha o adaptador compilável">
              <p>O Cargo compila a crate inteira, mesmo quando filtramos os testes. Como o contrato passou a exigir <code>update</code>, use esta versão provisória do adaptador até implementar a operação no Turso. Os testes do caso de uso chamam o repositório em memória.</p>
              <Code language="rust" path="src/features/task/infra/repositories/turso/turso_task_repository.rs">{`use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
    infra::repositories::turso::{find_tasks::find_tasks, save_task::save_task},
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

    async fn update(&self, _task: &Task) -> Result<UpdateTaskOutcome, String> {
        Err("atualização de tarefas ainda não implementada".to_string())
    }
}
`}</Code>
            </Subchapter>
            <p>Na raiz de <code>tasks-api</code>, rode os testes do caso de uso.</p>
            <Code language="bash">{`cargo test features::task::app::usecases::update_task::tests
`}</Code>
            <p>O resumo deve mostrar <strong>5 testes aprovados</strong>.</p>
            <Glossary terms={["test_double", "tokio", "tests", "unwrap", "enum_match", "result"]} />
          </Chapter>
          <Chapter {...chapters.escrevaAOperacaoNoTurso}>
            <p>Com o caso de uso testado em memória, implemente a atualização no Turso e trate o caso em que nenhuma linha corresponde ao identificador.</p>
            <Subchapter id="src-features-task-infra-turso-mod-rs" title={<code>src/features/task/infra/repositories/turso/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/mod.rs" checkpoint>{`mod find_tasks;
mod save_task;
mod task_row;
mod update_task;

pub mod turso_task_repository;

#[cfg(test)]
mod tests;
`}</Code>
              <p><code>mod update_task;</code> declara o novo arquivo da operação. A declaração da suíte Turso permanece no mesmo módulo.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-update-task-rs" title={<code>src/features/task/infra/repositories/turso/update_task.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/update_task.rs" checkpoint>{`use toasty::Db;

use crate::features::task::{
    app::interfaces::task_repository::UpdateTaskOutcome, domain::task::Task,
};

pub async fn update_task(database: &Db, task: &Task) -> Result<UpdateTaskOutcome, String> {
    let mut database = database.clone();
    let affected =
        toasty::sql::statement("UPDATE tasks SET name = ?1, description = ?2 WHERE id = ?3")
            .bind(task.name.as_str())
            .bind_typed(task.description.clone(), toasty::schema::db::Type::Text)
            .bind(task.id.as_str())
            .exec(&mut database)
            .await
            .map_err(|_| "não foi possível atualizar a tarefa".to_string())?;

    Ok(if affected > 0 {
        UpdateTaskOutcome::Updated
    } else {
        UpdateTaskOutcome::NotFound
    })
}
`}</Code>
              <p>O Toasty oferece três formas de escrever essa atualização. O que muda é o alvo que você passa e o resultado que recebe.</p>
              <ul>
                <li><code>row.update().name(...).exec(...)</code> parte de uma <code>TaskRow</code> mutável que você já tem em memória. O Toasty usa a chave primária da instância para atualizar o banco e recarrega os campos na própria instância.</li>
                <li><code>toasty::update!(alvo &#123; ... &#125;).exec(...)</code> é uma sintaxe mais curta para o mesmo builder. O alvo pode ser uma instância ou uma consulta como <code>TaskRow::filter_by_id(...)</code>. Com o filtro por ID, você pode atualizar sem carregar uma instância primeiro. Na versão do Toasty usada na aula, <code>exec()</code> nesse builder retorna <code>Result&lt;()&gt;</code>. Um <code>Ok(())</code> na atualização por consulta não informa quantas linhas foram afetadas.</li>
                <li><code>toasty::sql::statement("UPDATE ...")</code> executa o SQL que você escreve e retorna a quantidade de linhas afetadas. Aqui, essa contagem permite distinguir os dois resultados com um único <code>UPDATE</code>.</li>
              </ul>
              <p>O <code>WHERE id = ?3</code> limita a atualização a uma tarefa. Se uma linha for afetada, devolvemos <code>Updated</code>. Se nenhuma linha for afetada, devolvemos <code>NotFound</code>, que o handler transforma em <code>404 Not Found</code>. Uma falha na execução segue pelo <code>map_err</code> como erro do repositório.</p>
              <p>As chamadas a <code>bind</code> e <code>bind_typed</code> passam o nome, a descrição e o ID na ordem de <code>?1</code>, <code>?2</code> e <code>?3</code>. <code>bind_typed</code> informa que a descrição é texto mesmo quando o valor enviado é <code>NULL</code>.</p>
            </Subchapter>
            <Glossary terms={["toasty", "sql_parameters", "option", "enum_match", "clone", "map_err", "question_mark"]} />
          </Chapter>
          <Chapter {...chapters.ligueAOperacaoAoRepositorio}>
            <p>Com a operação SQL pronta, implemente <code>update</code> no repositório para devolver à aplicação o resultado da atualização. Substitua a versão provisória do adaptador pelo arquivo completo abaixo.</p>
            <Subchapter id="src-features-task-infra-turso-turso-task-repository-rs" title={<code>src/features/task/infra/repositories/turso/turso_task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/turso_task_repository.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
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
}
`}</Code>
              <p>O adaptador implementa o novo método chamando <code>update_task</code>. Os métodos de criação e consulta continuam no mesmo repositório.</p>
            </Subchapter>
            <Glossary terms={["trait", "enum_match", "toasty", "async", "result"]} />
          </Chapter>
          <Chapter {...chapters.testeAOperacaoNoTurso}>
            <p>Antes de expor a atualização por HTTP, teste a operação pelo próprio repositório. Os testes chamam <code>update()</code> com um banco Turso em memória.</p>
            <Subchapter id="src-features-task-infra-turso-tests-mod-rs" title={<code>src/features/task/infra/repositories/turso/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/mod.rs" checkpoint>{`mod queries;
mod saves;
mod support;
mod updates;
`}</Code>
              <p>Acrescente o arquivo da operação à suíte do adaptador.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-tests-updates-rs" title={<code>src/features/task/infra/repositories/turso/tests/updates.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/updates.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::{TaskRepository, UpdateTaskOutcome},
    domain::task::Task,
    infra::repositories::turso::turso_task_repository::TursoTaskRepository,
};

use crate::features::task::infra::repositories::turso::tests::support::test_database;

async fn check_update(description: Option<String>) {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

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
    let repository = TursoTaskRepository::new(database);

    let task = Task::new("missing".to_string(), "Nome".to_string(), None).unwrap();

    assert_eq!(
        repository.update(&task).await.unwrap(),
        UpdateTaskOutcome::NotFound
    );
    assert!(repository.find_all().await.unwrap().is_empty());
}

#[tokio::test]
async fn returns_update_failure() {
    let mut database = test_database().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database)
        .await
        .unwrap();

    let repository = TursoTaskRepository::new(database);

    let task = Task::new("1".to_string(), "Nome".to_string(), None).unwrap();

    assert_eq!(
        repository.update(&task).await.unwrap_err(),
        "não foi possível atualizar a tarefa"
    );
}
`}</Code>
              <p><strong>Turso · 4 testes novos.</strong> As verificações conferem atualização seletiva, repetição da mesma atualização, remoção da descrição, ID ausente e falha técnica.</p>
            </Subchapter>
            <p>Na raiz de <code>tasks-api</code>, execute os testes do repositório para a atualização.</p>
            <Code language="bash">{`cargo test features::task::infra::repositories::turso::tests::updates
`}</Code>
            <p>O resumo deve mostrar <strong>4 testes aprovados</strong>.</p>
            <Glossary terms={["memory_db", "sql_parameters", "tokio", "tests", "unwrap", "enum_match", "option"]} />
          </Chapter>
          <Chapter {...chapters.prepareOsServicos}>
            <p id="complete-a-montagem-dos-servicos" class="scroll-mt-4">Com a atualização verificada no Turso, substitua <code>services.rs</code> pelo arquivo completo abaixo. Ele adiciona <code>UpdateTask</code> a <code>TaskServices</code> e preserva o teste da aula de criação.</p>
            <Subchapter id="prepare-os-servicos" title={<code id="src-features-task-infra-services-rs" class="scroll-mt-4">src/features/task/infra/services.rs</code>}>
              <Code language="rust" path="src/features/task/infra/services.rs" checkpoint>{`use toasty::Db;

use crate::features::task::{
    app::usecases::{create_task::CreateTask, list_tasks::ListTasks, update_task::UpdateTask},
    infra::repositories::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
    pub list: ListTasks<TursoTaskRepository>,
    pub update: UpdateTask<TursoTaskRepository>,
}

impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository.clone()),
            list: ListTasks::new(repository.clone()),
            update: UpdateTask::new(repository),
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
              <p>Acrescente <code>update</code> aos serviços. Ele recebe um repositório que acessa o mesmo banco usado pelas outras operações.</p>
            </Subchapter>
            <Glossary terms={["generics", "clone", "ownership", "toasty"]} />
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
mod list_tasks;
mod support;
mod update_task;
`}</Code>
              <p>Acrescente os cenários da nova rota aos testes do router.</p>
            </Subchapter>
            <Subchapter id="src-app-tests-update-task-rs" title={<code>src/app/tests/update_task.rs</code>}>
              <Code language="rust" path="src/app/tests/update_task.rs" checkpoint>{`use axum::{Router, http::StatusCode, response::Response};
use serde_json::{Value, json};

use crate::app::tests::support::{
    create_task, json_body, request, task_count, test_app, text_body,
};

async fn put_task(app: &Router, id: &str, body: &str) -> Response {
    request(
        app,
        "PUT",
        &format!("/tasks/{id}"),
        body,
        "application/json",
    )
    .await
}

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

    let rows = toasty::sql::query("SELECT name, description FROM tasks WHERE id = ?1")
        .bind(id)
        .exec(&mut database.clone())
        .await
        .unwrap();

    let row = rows[0].as_record_unwrap();

    assert_eq!(row[0].as_str().unwrap(), "Revisar Rust");
    assert_eq!(row[1].as_str().unwrap(), "Nova descrição");

    assert_eq!(task_count(&database).await, 2);
    let other_id = other["id"].as_str().unwrap();
    let rows = toasty::sql::query("SELECT name, description FROM tasks WHERE id = ?1")
        .bind(other_id)
        .exec(&mut database.clone())
        .await
        .unwrap();
    let row = rows[0].as_record_unwrap();
    assert_eq!(row[0].as_str().unwrap(), "Outra");
    assert_eq!(row[1].as_str().unwrap(), "Preservar");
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

        let rows = toasty::sql::query("SELECT description FROM tasks WHERE id = ?1")
            .bind(id)
            .exec(&mut database.clone())
            .await
            .unwrap();

        assert_eq!(rows[0].as_record_unwrap()[0], toasty::stmt::Value::Null);
    }
}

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

    let rows = toasty::sql::query("SELECT name, description FROM tasks WHERE id = ?1")
        .bind(id)
        .exec(&mut database.clone())
        .await
        .unwrap();

    let row = rows[0].as_record_unwrap();

    assert_eq!(row[0].as_str().unwrap(), "Original");
    assert_eq!(row[1].as_str().unwrap(), "Descrição anterior");
}

#[tokio::test]
async fn persistence_failure_returns_internal_server_error() {
    let (app, database) = test_app().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database.clone())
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
              <p><strong>HTTP · 5 testes novos.</strong> Os cenários verificam a resposta atualizada, descrição omitida ou nula, ID ausente, dados inválidos e erro de banco.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "http", "json_format", "tokio", "tests", "unwrap"]} />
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
│   │       │           ├── find_tasks.rs
│   │       │           ├── mod.rs
│   │       │           ├── save_task.rs
│   │       │           ├── task_row.rs
│   │       │           ├── tests/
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
            <LessonReview questions={reviews[lesson.id]} />
          </Chapter>
        </LessonBody>
      </Lesson>
      <LessonPagination {...pagination} />
    </LessonLayout>
  )
}
