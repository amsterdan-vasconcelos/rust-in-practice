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
  "Pedir ao repositório a lista de tarefas",
  "Ler os registros do Turso em ordem e reconstruir as tarefas",
  "Devolver uma lista JSON pela rota GET /tasks",
]

const chapters = {
  atualizeOContrato: { id: "1-escreva-a-operacao-na-aplicacao", title: "1. Atualize o contrato do repositório" },
  implementeOCasoDeUso: { id: "implemente-o-caso-de-uso", title: "2. Implemente o caso de uso de listagem" },
  prepareORepositorioEmMemoria: { id: "4-acrescente-e-rode-os-testes", title: "3. Prepare o repositório em memória" },
  testeOCasoDeUso: { id: "teste-o-caso-de-uso", title: "4. Teste o caso de uso de listagem" },
  rodeOsTestesDaAplicacao: { id: "rode-os-testes-da-aplicacao", title: "5. Rode os testes da aplicação" },
  escrevaAOperacaoNoTurso: { id: "2-implemente-a-operacao-no-banco", title: "6. Consulte as tarefas no Turso" },
  ligueAOperacaoAoRepositorio: { id: "ligue-a-operacao-ao-repositorio", title: "7. Ligue a consulta ao repositório" },
  prepareOsServicos: { id: "3-conecte-o-servico-e-exponha-a-rota", title: "8. Adicione a listagem aos serviços" },
  testeAOperacaoNoTurso: { id: "teste-a-operacao-no-turso", title: "9. Teste a listagem no Turso" },
  escrevaOHandlerERegistreARota: { id: "escreva-o-handler-e-registre-a-rota", title: "10. Escreva o handler de listagem e registre a rota" },
  testeARotaHttp: { id: "teste-a-rota-http", title: "11. Teste a rota de listagem" },
  rodeASuite: { id: "rode-a-suite-de-testes", title: "12. Rode a suíte de testes" },
  confiraSuaArvoreDeArquivos: { id: "5-confira-sua-arvore-de-arquivos", title: "13. Confira sua árvore de arquivos" },
  experimenteComXh: { id: "experimente-com-xh", title: "14. Experimente a rota com xh" },
  review: { id: "confira-sua-compreensao", title: "15. Confira sua compreensão" },
}

export default function ListLesson() {
  const { lesson, total, pagination } = getLessonPage("07-list")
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
          <p>Agora o cliente pode consultar as tarefas salvas com <code>GET /tasks</code>. A resposta vai ser uma lista em JSON.</p>
          <p>Todos os caminhos e comandos abaixo partem de <code>tasks-api</code>. Crie ou substitua o arquivo pelo bloco completo indicado. Alguns arquivos crescem em duas etapas. Quando eles reaparecerem na parte de testes, copie a versão completa.</p>
          <Chapter {...chapters.atualizeOContrato}>
            <p>Antes de escrever o caso de uso, acrescente ao contrato a operação de consulta que devolve as tarefas.</p>
            <Subchapter id="src-features-task-app-interfaces-task-repository-rs" title={<code>src/features/task/app/interfaces/task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/app/interfaces/task_repository.rs" checkpoint>{`use crate::features::task::domain::task::Task;

pub trait TaskRepository {
    async fn save(&self, task: &Task) -> Result<(), String>;

    async fn find_all(&self) -> Result<Vec<Task>, String>;
}
`}</Code>
              <p>A assinatura nova é <code>find_all</code>. Se a consulta der certo, ela devolve um <code>Vec&lt;Task&gt;</code>. Quando o banco está vazio, o vetor vem vazio.</p>
            </Subchapter>
            <Glossary terms={["trait", "vec", "async", "result"]} />
          </Chapter>
          <Chapter {...chapters.implementeOCasoDeUso}>
            <p>Com <code>find_all</code> definido na interface, declare <code>list_tasks</code> e implemente o caso de uso que chama essa operação.</p>
            <Subchapter id="src-features-task-app-usecases-mod-rs" title={<code>src/features/task/app/usecases/mod.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/mod.rs" checkpoint>{`pub mod create_task;
pub mod list_tasks;

#[cfg(test)]
mod test_repository;
`}</Code>
              <p>Acrescente <code>list_tasks</code> aos casos de uso. A declaração que carrega o repositório em memória continua disponível para os testes.</p>
            </Subchapter>
            <Subchapter id="implemente-list-tasks-rs" title={<code>src/features/task/app/usecases/list_tasks.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/list_tasks.rs">{`use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};

pub struct ListTasks<R> {
    repository: R,
}

impl<R: TaskRepository> ListTasks<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self) -> Result<Vec<Task>, String> {
        self.repository.find_all().await
    }
}
`}</Code>
              <p><code>ListTasks</code> usa o mesmo padrão de <code>CreateTask</code>. O construtor recebe o repositório e <code>execute</code> delega a consulta para <code>find_all</code>.</p>
            </Subchapter>
            <Glossary terms={["modules", "generics", "trait", "vec", "async", "result"]} />
          </Chapter>
          <Chapter {...chapters.prepareORepositorioEmMemoria}>
            <p>Antes de testar o caso de uso, ensine o repositório em memória a devolver as tarefas salvas e a simular uma falha de leitura.</p>
            <Subchapter id="src-features-task-app-usecases-test-repository-rs" title={<code>src/features/task/app/usecases/test_repository.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/test_repository.rs" checkpoint>{`use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};
use std::sync::Mutex;

#[derive(Default)]
pub struct InMemoryTaskRepository {
    pub tasks: Mutex<Vec<Task>>,
    pub fail_on_save: bool,
    pub fail_on_find: bool,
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
}
`}</Code>
              <p>O repositório em memória agora também devolve as tarefas guardadas. Ele pode simular uma falha de leitura para os testes.</p>
            </Subchapter>
            <Glossary terms={["test_double", "vec", "mutex", "clone", "unwrap", "result"]} />
          </Chapter>
          <Chapter {...chapters.testeOCasoDeUso}>
            <p>Com o repositório em memória pronto, verifique como o caso de uso se comporta com tarefas, sem tarefas e quando a leitura falha.</p>
            <Subchapter id="src-features-task-app-usecases-list-tasks-rs" title={<code>src/features/task/app/usecases/list_tasks.rs</code>}>
              <Code language="rust" path="src/features/task/app/usecases/list_tasks.rs" checkpoint>{`use crate::features::task::{app::interfaces::task_repository::TaskRepository, domain::task::Task};

pub struct ListTasks<R> {
    repository: R,
}

impl<R: TaskRepository> ListTasks<R> {
    pub fn new(repository: R) -> Self {
        Self { repository }
    }

    pub async fn execute(&self) -> Result<Vec<Task>, String> {
        self.repository.find_all().await
    }
}

#[cfg(test)]
mod tests {
    use crate::features::task::app::usecases::list_tasks::*;
    use crate::features::task::app::usecases::test_repository::InMemoryTaskRepository;

    #[tokio::test]
    async fn returns_empty_when_no_tasks_exist() {
        let usecase = ListTasks::new(InMemoryTaskRepository::default());

        assert!(usecase.execute().await.unwrap().is_empty());
    }

    #[tokio::test]
    async fn returns_saved_tasks() {
        let repository = InMemoryTaskRepository::default();

        let first = Task::new("2".to_string(), "Revisar".to_string(), None).unwrap();

        let second = Task::new(
            "1".to_string(),
            "Estudar".to_string(),
            Some("Ler".to_string()),
        )
        .unwrap();

        repository.save(&first).await.unwrap();
        repository.save(&second).await.unwrap();

        let tasks = ListTasks::new(repository).execute().await.unwrap();

        assert_eq!(tasks.len(), 2);

        assert_eq!(tasks[0].id, "1");
        assert_eq!(tasks[0].name, "Estudar");
        assert_eq!(tasks[0].description, Some("Ler".to_string()));

        assert_eq!(tasks[1].id, "2");
        assert_eq!(tasks[1].description, None);
    }

    #[tokio::test]
    async fn returns_repository_failure() {
        let repository = InMemoryTaskRepository {
            fail_on_find: true,
            ..Default::default()
        };

        let result = ListTasks::new(repository).execute().await;

        assert_eq!(result.unwrap_err(), "falha simulada ao listar tarefas");
    }
}
`}</Code>
              <p><strong>Aplicação · 3 testes novos.</strong> Os cenários verificam a lista vazia, o retorno das tarefas salvas e a propagação de uma falha de leitura.</p>
            </Subchapter>
            <Glossary terms={["test_double", "tokio", "tests", "unwrap", "vec", "result"]} />
          </Chapter>
          <Chapter {...chapters.rodeOsTestesDaAplicacao}>
            <p>Agora vamos rodar os três testes de <code>ListTasks</code>. O filtro do Cargo escolhe quais testes executar depois da compilação. Como <code>TaskRepository</code> passou a exigir <code>find_all</code>, o adaptador Turso também precisa declarar o método para o projeto compilar.</p>
            <Subchapter id="find-all-provisorio" title="Mantenha o adaptador compilável">
              <p>Use esta versão provisória do adaptador. <code>find_all</code> devolve um erro até implementarmos a consulta. Os testes desta etapa usam o repositório em memória.</p>
              <Code language="rust" path="src/features/task/infra/repositories/turso/turso_task_repository.rs">{`use crate::features::task::{
    app::interfaces::task_repository::TaskRepository, domain::task::Task,
    infra::repositories::turso::save_task::save_task,
};

use toasty::Db;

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
        Err("consulta de tarefas ainda não implementada".to_string())
    }
}
`}</Code>
            </Subchapter>
            <p>Dentro de <code>tasks-api</code>, rode apenas os testes do caso de uso.</p>
            <Code language="bash">{`cargo test features::task::app::usecases::list_tasks::tests
`}</Code>
            <p>O resumo deve mostrar <strong>3 testes aprovados</strong>. Com o caso de uso verificado, siga para a consulta no Turso.</p>
            <Glossary terms={["cargo_commands", "trait", "tests"]} />
          </Chapter>
          <Chapter {...chapters.escrevaAOperacaoNoTurso}>
            <p>Com o caso de uso testado em memória, escreva a consulta no Turso e converta as linhas em entidades do domínio.</p>
            <Subchapter id="src-features-task-infra-turso-mod-rs" title={<code>src/features/task/infra/repositories/turso/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/mod.rs" checkpoint>{`mod find_tasks;
mod save_task;
mod task_row;

pub mod turso_task_repository;

#[cfg(test)]
mod tests;
`}</Code>
              <p><code>mod find_tasks;</code> declara o novo arquivo da operação. A declaração da suíte Turso permanece no mesmo módulo.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-task-row-rs" title={<code>src/features/task/infra/repositories/turso/task_row.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/task_row.rs" checkpoint>{`use crate::features::task::domain::task::Task;

#[derive(Debug, toasty::Model)]
#[table = "tasks"]
pub struct TaskRow {
    #[key]
    id: String,
    name: String,
    description: Option<String>,
}

impl TaskRow {
    pub fn into_task(self) -> Result<Task, String> {
        Task::new(self.id, self.name, self.description)
    }
}
`}</Code>
              <p><code>into_task</code> lê os campos privados de <code>TaskRow</code> dentro do próprio módulo e reconstrói a entidade. Ele passa por <code>Task::new</code> para conferir as regras do domínio também na leitura.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-find-tasks-rs" title={<code>src/features/task/infra/repositories/turso/find_tasks.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/find_tasks.rs" checkpoint>{`use toasty::Db;

use crate::features::task::{domain::task::Task, infra::repositories::turso::task_row::TaskRow};

pub async fn find_tasks(database: &Db) -> Result<Vec<Task>, String> {
    let mut database = database.clone();
    let fields = TaskRow::fields();
    let rows = TaskRow::all()
        .order_by((fields.name().asc(), fields.id().asc()))
        .exec(&mut database)
        .await
        .map_err(|_| "não foi possível consultar as tarefas".to_string())?;

    rows.into_iter().map(TaskRow::into_task).collect()
}
`}</Code>
              <p><code>TaskRow::fields()</code> é gerado por <code>#[derive(toasty::Model)]</code>. Ele oferece métodos que representam os campos do modelo na consulta. <code>fields.name()</code> e <code>fields.id()</code> representam as colunas <code>name</code> e <code>id</code> da tabela. Os valores de cada tarefa só são lidos quando <code>exec(&amp;mut database).await</code> executa a consulta.</p>
              <p><code>asc()</code> vem de <em>ascending</em> e pede ao banco uma ordenação crescente. <code>fields.name().asc()</code> coloca “Comprar leite” antes de “Estudar Rust”. Se duas tarefas têm o mesmo nome, <code>fields.id().asc()</code> desempata pelo ID, também em ordem crescente. Em SQL, isso corresponde a <code>ORDER BY name ASC, id ASC</code>.</p>
              <p>A última linha transforma as linhas do banco em tarefas do domínio em três etapas.</p>
              <ol>
                <li><code>into_iter()</code> consome a coleção <code>rows</code> e entrega cada <code>TaskRow</code> por valor, seguindo a ordem da consulta.</li>
                <li><code>map(TaskRow::into_task)</code> chama <code>into_task</code> para cada linha, como em <code>map(|row| row.into_task())</code>. Cada chamada produz um <code>Result&lt;Task, String&gt;</code>.</li>
                <li><code>collect()</code> percorre o iterador e reúne as tarefas em <code>Ok(Vec&lt;Task&gt;)</code> se todas as conversões derem certo. Ao encontrar o primeiro <code>Err</code>, ele para e retorna esse erro.</li>
              </ol>
              <p>O import de <code>TaskRow</code> parte da raiz da crate. <code>find_tasks</code> usa <code>pub</code> para que o módulo do repositório possa chamar a função. O módulo continua privado na declaração <code>mod find_tasks;</code>.</p>
            </Subchapter>
            <Glossary terms={["toasty", "sql_order", "iterators", "map", "map_err", "question_mark", "result", "clone"]} />
          </Chapter>
          <Chapter {...chapters.ligueAOperacaoAoRepositorio}>
            <p>A consulta já ordena e reconstrói as tarefas. Substitua a versão provisória do repositório pelo arquivo completo abaixo para que <code>find_all</code> passe a chamar essa consulta.</p>
            <Subchapter id="src-features-task-infra-turso-turso-task-repository-rs" title={<code>src/features/task/infra/repositories/turso/turso_task_repository.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/turso_task_repository.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::TaskRepository,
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
}
`}</Code>
              <p><code>find_all</code> chama a função de consulta. O <code>derive(Clone)</code> permite copiar o repositório, pois seu único campo é um <code>Db</code> clonável. Os clones acessam o mesmo banco.</p>
            </Subchapter>
            <Glossary terms={["clone", "trait", "result", "toasty"]} />
          </Chapter>
          <Chapter {...chapters.prepareOsServicos}>
            <p id="complete-a-montagem-dos-servicos" class="scroll-mt-4">Com o repositório pronto, substitua <code>services.rs</code> pelo arquivo completo abaixo. Ele adiciona <code>ListTasks</code> a <code>TaskServices</code> para disponibilizar a listagem ao handler e preserva o teste da aula de criação.</p>
            <Subchapter id="prepare-os-servicos" title={<code id="src-features-task-infra-services-rs" class="scroll-mt-4">src/features/task/infra/services.rs</code>}>
              <Code language="rust" path="src/features/task/infra/services.rs" checkpoint>{`use toasty::Db;

use crate::features::task::{
    app::usecases::{create_task::CreateTask, list_tasks::ListTasks},
    infra::repositories::turso::turso_task_repository::TursoTaskRepository,
};

pub struct TaskServices {
    pub create: CreateTask<TursoTaskRepository>,
    pub list: ListTasks<TursoTaskRepository>,
}

impl TaskServices {
    pub fn new(database: Db) -> Self {
        let repository = TursoTaskRepository::new(database);
        Self {
            create: CreateTask::new(repository.clone()),
            list: ListTasks::new(repository),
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
              <p><code>TaskServices</code> passa a ter <code>create</code> e <code>list</code>. Como os construtores recebem o repositório por valor, um fica com o clone e o outro recebe o valor original.</p>
            </Subchapter>
            <Glossary terms={["generics", "clone", "ownership", "memory_db", "tokio", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.testeAOperacaoNoTurso}>
            <p>Antes de expor a listagem por HTTP, teste a consulta pelo próprio repositório. Os testes chamam <code>find_all()</code> com um banco Turso em memória.</p>
            <Subchapter id="src-features-task-infra-turso-tests-mod-rs" title={<code>src/features/task/infra/repositories/turso/tests/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/mod.rs" checkpoint>{`mod queries;
mod saves;
mod support;
`}</Code>
              <p>Acrescente o arquivo da operação à suíte do adaptador.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-turso-tests-queries-rs" title={<code>src/features/task/infra/repositories/turso/tests/queries.rs</code>}>
              <Code language="rust" path="src/features/task/infra/repositories/turso/tests/queries.rs" checkpoint>{`use crate::features::task::{
    app::interfaces::task_repository::TaskRepository, domain::task::Task,
    infra::repositories::turso::turso_task_repository::TursoTaskRepository,
};

use crate::features::task::infra::repositories::turso::tests::support::test_database;

#[tokio::test]
async fn returns_empty_when_no_tasks_exist() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    assert!(repository.find_all().await.unwrap().is_empty());
}

#[tokio::test]
async fn lists_tasks_in_name_and_id_order() {
    let database = test_database().await;
    let repository = TursoTaskRepository::new(database);

    for (id, name, description) in [
        ("3", "Revisar", None),
        ("2", "Estudar", Some("  Ler  ")),
        ("1", "Estudar", Some("")),
    ] {
        let description = description.map(|text| text.to_string());

        let task = Task::new(id.to_string(), name.to_string(), description).unwrap();

        repository.save(&task).await.unwrap();
    }

    let tasks = repository.find_all().await.unwrap();

    assert_eq!(tasks.len(), 3);

    assert_eq!(tasks[0].id, "1");
    assert_eq!(tasks[0].description, Some(String::new()));

    assert_eq!(tasks[1].id, "2");
    assert_eq!(tasks[1].description, Some("  Ler  ".to_string()));

    assert_eq!(tasks[2].id, "3");
    assert_eq!(tasks[2].description, None);
}

#[tokio::test]
async fn returns_query_failure() {
    let mut database = test_database().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database)
        .await
        .unwrap();

    let repository = TursoTaskRepository::new(database);

    assert_eq!(
        repository.find_all().await.unwrap_err(),
        "não foi possível consultar as tarefas"
    );
}

#[tokio::test]
async fn rejects_invalid_fields_stored_in_database() {
    let mut database = test_database().await;
    let repository = TursoTaskRepository::new(database.clone());
    let task = Task::new("1".to_string(), "Estudar".to_string(), None).unwrap();
    repository.save(&task).await.unwrap();
    for (name, description, expected_error) in [
        ("   ", None, "o nome da tarefa não pode ser vazio"),
        (
            "Estudar",
            Some("a".repeat(5_001)),
            "a descrição não pode exceder 5000 caracteres",
        ),
    ] {
        toasty::sql::statement("UPDATE tasks SET name = ?1, description = ?2 WHERE id = ?3")
            .bind(name)
            .bind_typed(description, toasty::schema::db::Type::Text)
            .bind(task.id.as_str())
            .exec(&mut database)
            .await
            .unwrap();
        assert_eq!(repository.find_all().await.unwrap_err(), expected_error);
    }
}
`}</Code>
              <p><strong>Turso · 4 testes novos.</strong> A consulta é exercitada com banco vazio, registros fora de ordem, falha na leitura e dados armazenados que violam as regras do domínio.</p>
            </Subchapter>
            <p>Na raiz de <code>tasks-api</code>, rode os quatro testes de consulta do repositório.</p>
            <Code language="bash">{`cargo test features::task::infra::repositories::turso::tests::queries
`}</Code>
            <p>O Cargo ainda compila a crate inteira. O filtro executa só os testes da consulta, e a rota <code>GET /tasks</code> será implementada na próxima etapa.</p>
            <Glossary terms={["memory_db", "sql_order", "tokio", "tests", "unwrap", "vec"]} />
          </Chapter>
          <Chapter {...chapters.escrevaOHandlerERegistreARota}>
            <p>Com a consulta testada no Turso e <code>services.list</code> disponível, passe para a camada HTTP. Declare o módulo de listagem, escreva o handler que devolve as tarefas em JSON e registre <code>GET /tasks</code>.</p>
            <Subchapter id="src-features-task-infra-http-mod-rs" title={<code>src/features/task/infra/http/axum/mod.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/mod.rs" checkpoint>{`pub mod create_task;
pub mod list_tasks;
pub mod routes;
pub mod task_response;
`}</Code>
              <p>Declare <code>list_tasks</code> antes de escrever o novo handler.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-http-list-tasks-rs" title={<code>src/features/task/infra/http/axum/list_tasks.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/list_tasks.rs" checkpoint>{`use std::sync::Arc;

use axum::{Json, extract::State, http::StatusCode};

use crate::features::task::infra::{
    http::axum::task_response::TaskResponse, services::TaskServices,
};

pub async fn list_tasks(
    State(services): State<Arc<TaskServices>>,
) -> Result<Json<Vec<TaskResponse>>, (StatusCode, String)> {
    let tasks = services.list.execute().await.map_err(|_| {
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            "não foi possível listar as tarefas".to_string(),
        )
    })?;

    let mut response = Vec::new();

    for task in tasks {
        response.push(TaskResponse::from(task));
    }

    Ok(Json(response))
}
`}</Code>
              <p>Depois de chamar <code>services.list.execute()</code>, o handler percorre o vetor e transforma cada tarefa em <code>TaskResponse</code>. O retorno <code>Json(response)</code> vira um array JSON, inclusive <code>[]</code> para uma lista vazia.</p>
            </Subchapter>
            <Subchapter id="src-features-task-infra-http-routes-rs" title={<code>src/features/task/infra/http/axum/routes.rs</code>}>
              <Code language="rust" path="src/features/task/infra/http/axum/routes.rs" checkpoint>{`use crate::features::task::infra::{
    http::axum::{create_task::create_task, list_tasks::list_tasks},
    services::TaskServices,
};

use axum::{Router, routing::post};
use std::sync::Arc;

pub fn router() -> Router<Arc<TaskServices>> {
    Router::new().route("/tasks", post(create_task).get(list_tasks))
}
`}</Code>
              <p><code>post(create_task).get(list_tasks)</code> reúne os dois métodos na mesma rota. O Axum escolhe o handler pelo método da requisição.</p>
            </Subchapter>
            <Glossary terms={["router", "state", "json", "iterators", "from_into", "map_err", "into_response"]} />
          </Chapter>
          <Chapter {...chapters.testeARotaHttp}>
            <p>Com os serviços montados, envie requisições ao router e confira o status e o array JSON, inclusive quando não houver tarefas.</p>
            <Subchapter id="src-app-tests-mod-rs" title={<code>src/app/tests/mod.rs</code>}>
              <Code language="rust" path="src/app/tests/mod.rs" checkpoint>{`mod create_task;
mod list_tasks;
mod support;
`}</Code>
              <p>Acrescente os cenários da nova rota aos testes do router.</p>
            </Subchapter>
            <Subchapter id="src-app-tests-list-tasks-rs" title={<code>src/app/tests/list_tasks.rs</code>}>
              <Code language="rust" path="src/app/tests/list_tasks.rs" checkpoint>{`use axum::http::StatusCode;
use serde_json::{Value, json};

use crate::app::tests::support::{
    create_task, json_body, request, task_count, test_app, text_body,
};

#[tokio::test]
async fn lists_empty_collection() {
    let (app, _) = test_app().await;

    let response = request(&app, "GET", "/tasks", "", "application/json").await;

    assert_eq!(response.status(), StatusCode::OK);

    let body: Value = json_body(response).await;

    assert_eq!(body, json!([]));
}

#[tokio::test]
async fn lists_created_tasks() {
    let (app, database) = test_app().await;
    let mut created = Vec::new();

    for name in ["Revisar", "Estudar"] {
        let body = create_task(&app, name, None).await;

        created.push(body);
    }

    let response = request(&app, "GET", "/tasks", "", "application/json").await;

    assert_eq!(response.status(), StatusCode::OK);
    assert_eq!(response.headers()["content-type"], "application/json");

    let body: Value = json_body(response).await;

    assert_eq!(body, json!([created[1], created[0]]));
    assert_eq!(task_count(&database).await, 2);
}

#[tokio::test]
async fn listing_failure_returns_internal_server_error() {
    let (app, database) = test_app().await;

    toasty::sql::statement("DROP TABLE tasks")
        .exec(&mut database.clone())
        .await
        .unwrap();

    let response = request(&app, "GET", "/tasks", "", "application/json").await;

    assert_eq!(response.status(), StatusCode::INTERNAL_SERVER_ERROR);

    assert_eq!(
        text_body(response).await,
        "não foi possível listar as tarefas"
    );
}
`}</Code>
              <p><strong>HTTP · 3 testes novos.</strong> O router deve devolver um array vazio, listar as tarefas criadas e responder 500 quando a leitura falhar.</p>
            </Subchapter>
            <Glossary terms={["http_tests", "http", "json_format", "tokio", "tests", "unwrap"]} />
          </Chapter>
          <Chapter {...chapters.rodeASuite}>
            <p>Com os testes da listagem incluídos, rode a suíte na raiz de <code>tasks-api</code> para conferir também a criação de tarefas.</p>
            <Code language="bash">{`cargo test
`}</Code>
            <p>O resumo deve mostrar <strong>34 testes aprovados</strong>. A rota de criação continua coberta pela mesma suíte.</p>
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
│   │       └── support.rs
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
│   │       │       └── test_repository.rs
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
│   │       │   │       └── task_response.rs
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
            <p>Se você já iniciou o servidor, a pasta <code>tasks-api</code> também pode conter <code>tasks.db</code> e arquivos auxiliares do banco.</p>
            <Glossary terms={["modules"]} />
          </Chapter>
          <Chapter {...chapters.experimenteComXh}>
            <p>Com <code>GET /tasks</code> disponível, inicie a API atualizada na pasta <code>tasks-api</code> e consulte as tarefas gravadas.</p>
            <Code language="bash">{`cargo run
`}</Code>
            <p>Deixe esse terminal aberto. Em outro terminal, envie a requisição com <code>xh</code>.</p>
            <Code language="bash">{`xh --print=hb GET http://127.0.0.1:3000/tasks
`}</Code>
            <p>Espere <strong>200 OK</strong> com um array em JSON. Procure a tarefa criada na aula anterior. A ordem é por nome, com o ID como desempate. Um banco sem tarefas retorna <code>[]</code>.</p>
            <p>Pare o servidor com Ctrl+C quando terminar.</p>
            <Glossary terms={["cargo_commands", "xh", "http", "json_format"]} />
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
